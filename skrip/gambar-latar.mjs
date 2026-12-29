import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  LANGIT,
  LEBAR,
  NAMA_FASE,
  TINGGI,
  buatAcak,
  campur,
  hex,
  render,
} from './latar/pustaka.mjs';
import { animasiKarakter } from './sprite/karakter.mjs';

const AKAR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const KELUAR = path.join(AKAR, 'public/aset/latar');
const PEMBUAT = {
  fuji: async () => [
    (await import('./latar/fuji.mjs')).gambarFuji(),
    (await import('./latar/depanFuji.mjs')).depanFuji(),
  ],
  kyoto: async () => [
    (await import('./latar/kyoto.mjs')).gambarKyoto(),
    (await import('./latar/kyoto.mjs')).depanKyoto(),
  ],
  amalfi: async () => [
    (await import('./latar/amalfi.mjs')).gambarAmalfi(),
    (await import('./latar/amalfi.mjs')).depanAmalfi(),
  ],
  venesia: async () => [
    (await import('./latar/venesia.mjs')).gambarVenesia(),
    (await import('./latar/venesia.mjs')).depanVenesia(),
  ],
};

const argumen = process.argv.slice(2);
const folderPratinjau = argumen.find((a) => a.startsWith('--pratinjau='))?.split('=')[1];
const pilihan = argumen.filter((a) => !a.startsWith('--'));

const gambar = (data) =>
  sharp(Buffer.from(data.buffer), { raw: { width: LEBAR, height: TINGGI, channels: 4 } });

function rgbaDepan(k) {
  const out = new Uint8ClampedArray(LEBAR * TINGGI * 4);
  for (let i = 0; i < LEBAR * TINGGI; i++)
    if (k.a[i]) out.set([k.rgb[i * 3], k.rgb[i * 3 + 1], k.rgb[i * 3 + 2], 255], i * 4);
  return out;
}

/** Merah: air (255) atau lantai teras yang tidak tertutup benda (64). Hijau: benda di depan penghuni bergerak. Biru: dedaunan yang ikut angin. */
function topeng(k, { air }, kDepan) {
  const out = new Uint8ClampedArray(LEBAR * TINGGI * 4);
  for (let y = 0; y < TINGGI; y++)
    for (let x = 0; x < LEBAR; x++) {
      const i = y * LEBAR + x;
      const basah = air && y >= air.y0 && y < air.y1 && air.topeng(x, y);
      const lantai =
        y >= 203 && [0, 1, 2].every((c) => kDepan.rgb[i * 3 + c] === kDepan.lantai[i * 3 + c]);
      out.set(
        [lantai ? 64 : basah ? 255 : 0, k.tanda[i] & 1 ? 255 : 0, k.tanda[i] & 2 ? 255 : 0, 255],
        i * 4,
      );
    }
  return out;
}

function tumpuk(bawah, atas) {
  const out = bawah.slice();
  for (let i = 0; i < out.length; i += 4) if (atas[i + 3]) out.set(atas.subarray(i, i + 4), i);
  return out;
}

const TINT = { pagi: '#e9dcea', siang: '#ffffff', sore: '#cf9ca6', malam: '#6d6490' };

const ORANG = animasiKarakter().kerja.frame[0].lembar;

function pratinjau(belakang, depan, fase) {
  const langit = LANGIT[fase].map(hex);
  const tint = hex(TINT[fase]);
  const out = new Uint8ClampedArray(LEBAR * TINGGI * 4);
  for (let y = 0; y < TINGGI; y++)
    for (let x = 0; x < LEBAR; x++) {
      const i = (y * LEBAR + x) * 4;
      const t = Math.min(0.999, y / 135) * 3;
      let c = campur(langit[Math.floor(t)], langit[Math.floor(t) + 1], t % 1);
      if (belakang[i + 3]) c = [belakang[i], belakang[i + 1], belakang[i + 2]];
      const orang = ORANG.ambil(x - 216, y - 140);
      if (depan[i + 3]) c = [0, 1, 2].map((j) => (depan[i + j] * tint[j]) / 255);
      if (orang) c = hex(orang).map((v, j) => (v * tint[j]) / 255);
      out.set([...c, 255], i);
    }
  return out;
}

/** Titik air yang terlihat (tidak tertutup teras) untuk animasi kilau. */
function titikKilau(kanvas, opsi, depan) {
  if (!opsi.air) return [];
  const acak = buatAcak(7);
  const hasil = [];
  for (let n = 0; n < 20_000 && hasil.length < 110; n++) {
    const x = Math.floor(acak() * LEBAR);
    const y = Math.floor(opsi.air.y0 + 2 + acak() * (174 - opsi.air.y0));
    if (!opsi.air.topeng(x, y) || !opsi.air.topeng(x + 3, y)) continue;
    if (depan[(y * LEBAR + x) * 4 + 3] || depan[(y * LEBAR + x + 3) * 4 + 3]) continue;
    hasil.push([x, y]);
  }
  return hasil;
}

const BERKAS_KILAU = path.join(AKAR, 'src/adegan/latar/kilau.json');
let kilau = {};
try {
  kilau = JSON.parse(readFileSync(BERKAS_KILAU, 'utf8'));
} catch {
  /* berkas dibuat pada pemakaian pertama */
}

mkdirSync(KELUAR, { recursive: true });
for (const id of pilihan.length ? pilihan : Object.keys(PEMBUAT)) {
  const [{ kanvas, opsi }, kDepan] = await PEMBUAT[id]();
  const depan = rgbaDepan(kDepan);
  const gantung = rgbaDepan(kDepan.gantung);
  kilau[id] = titikKilau(kanvas, opsi, depan);
  const png = { palette: true, colours: 128, dither: 0, effort: 10 };
  await gambar(depan)
    .png(png)
    .toFile(path.join(KELUAR, `${id}-depan.png`));
  await gambar(gantung)
    .png(png)
    .toFile(path.join(KELUAR, `${id}-gantung.png`));
  await gambar(topeng(kanvas, opsi, kDepan))
    .png({ palette: true, colours: 16, dither: 0, effort: 10 })
    .toFile(path.join(KELUAR, `${id}-topeng.png`));
  const teras = tumpuk(depan, gantung);
  for (const fase of NAMA_FASE) {
    const belakang = render(kanvas, fase, opsi);
    await gambar(belakang)
      .png(png)
      .toFile(path.join(KELUAR, `${id}-${fase}.png`));
    if (fase === 'siang')
      await gambar(pratinjau(belakang, teras, fase))
        .resize(240, 135, { kernel: 'nearest' })
        .png(png)
        .toFile(path.join(KELUAR, `${id}-kecil.png`));
    if (folderPratinjau)
      await gambar(pratinjau(belakang, teras, fase))
        .resize(LEBAR * 3, TINGGI * 3, { kernel: 'nearest' })
        .png()
        .toFile(path.join(folderPratinjau, `${id}-${fase}.png`));
  }
  console.log(`Latar ${id} selesai.`);
}
writeFileSync(BERKAS_KILAU, `${JSON.stringify(kilau)}\n`);

if (!pilihan.length)
  await sharp(path.join(AKAR, 'public/aset/ruangan.png'))
    .flatten({ background: '#58a5e2' })
    .resize(240, 135, { kernel: 'nearest' })
    .png({ palette: true, colours: 64, dither: 0 })
    .toFile(path.join(KELUAR, 'kamar-kecil.png'));
