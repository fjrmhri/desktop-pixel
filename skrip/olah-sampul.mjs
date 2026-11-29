import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  akar,
  bacaLabel,
  cariObjek,
  olahPose,
  palet,
  pangkas,
  pratinjau,
  TRANSPARAN,
} from './grid-piksel.mjs';

const GENRE = ['chill', 'jazzy', 'sleepy'];
const SKALA_HARAPAN = 6;

const sumber = ['png', 'jpg', 'jpeg', 'webp']
  .map((ext) => path.join(akar, 'aset-sumber', `sampul.${ext}`))
  .find((f) => existsSync(f));
if (!sumber) {
  console.error(
    'Tidak ada aset-sumber/sampul.(png|jpg|jpeg|webp). Letakkan gambar sumber lalu ulangi.',
  );
  process.exit(1);
}

const { W, lab } = await bacaLabel(sumber);
const kotak = cariObjek(W, lab, 200);
const tengahBaris = [];
for (const k of kotak.map((k) => (k.y0 + k.y1) / 2).sort((x, y) => x - y)) {
  if (!tengahBaris.some((t) => Math.abs(t - k) < W.tinggi / 6)) tengahBaris.push(k);
}
const barisKe = (k) => tengahBaris.findIndex((t) => Math.abs(t - (k.y0 + k.y1) / 2) < W.tinggi / 6);
kotak.sort((a, b) => barisKe(a) - barisKe(b) || a.x0 - b.x0);

const argUrutan = process.argv[2];
const urutan = argUrutan
  ? argUrutan.split(',').map((g) => g.trim())
  : kotak.length === 6
    ? [...GENRE, ...GENRE]
    : null;
if (!urutan || urutan.length !== kotak.length || urutan.some((g) => !GENRE.includes(g))) {
  console.error(
    `Ditemukan ${kotak.length} sampul. Sebutkan genre tiap sampul berurutan per baris, mis.:
` +
      `  npm run aset:sampul -- ${Array.from({ length: kotak.length }, (_, i) => GENRE[i % 3]).join(',')}`,
  );
  process.exit(1);
}

const keluaran = path.join(akar, 'public', 'aset', 'sampul');
rmSync(keluaran, { recursive: true, force: true });
mkdirSync(keluaran, { recursive: true });
const harapan = SKALA_HARAPAN * (W.lebar / 1536);
const berkas = [];
const grids = [];
const hitung = { chill: 0, jazzy: 0, sleepy: 0 };
for (let i = 0; i < kotak.length; i++) {
  const genre = urutan[i];
  const varian = ++hitung[genre];
  const p = olahPose(lab, W, kotak[i], harapan);
  const terpangkas = pangkas(p.grid).grid;
  const sisi = Math.min(terpangkas.length, terpangkas[0].length);
  const oy = Math.floor((terpangkas.length - sisi) / 2);
  const ox = Math.floor((terpangkas[0].length - sisi) / 2);
  const grid = terpangkas.slice(oy, oy + sisi).map((r) => r.slice(ox, ox + sisi));
  const data = Buffer.alloc(sisi * sisi * 4);
  grid.forEach((r, y) =>
    r.forEach((l, x) => {
      if (l === TRANSPARAN) return;
      const j = (y * sisi + x) * 4;
      [data[j], data[j + 1], data[j + 2]] = palet[l];
      data[j + 3] = 255;
    }),
  );
  const nama = `${genre}-${varian}.png`;
  await sharp(data, { raw: { width: sisi, height: sisi, channels: 4 } })
    .png()
    .toFile(path.join(keluaran, nama));
  berkas.push(nama);
  grids.push(grid);
  console.log(`${nama}: ${sisi}x${sisi} piksel (skala ${p.s.toFixed(2)})`);
}

await pratinjau(path.join(akar, 'aset-sumber', 'bahan', 'hasil-sampul.png'), grids, 4);
const daftar = path.join(akar, 'public', 'aset', 'daftar-aset.json');
const lama = existsSync(daftar) ? JSON.parse(readFileSync(daftar, 'utf8')) : {};
writeFileSync(daftar, JSON.stringify({ ...lama, sampul: berkas.sort() }) + '\n');
console.log('Daftar aset diperbarui.');
