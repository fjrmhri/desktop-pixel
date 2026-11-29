import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  akar,
  bacaLabel,
  bersihkan,
  cariObjek,
  KODE,
  keTeks,
  olahPose,
  paletNama,
  pangkas,
  pratinjau,
  urutkanBaris,
} from './grid-piksel.mjs';

const TARGET = {
  karakter: { pose: ['kerja', 'merokok', 'bersandar'], skalaHarapan: 8 },
  kucing: { pose: ['diam', 'jalan', 'lompat', 'duduk', 'tidur'], skalaHarapan: 12 },
};

function cariSumber(nama) {
  return ['png', 'jpg', 'jpeg', 'webp']
    .map((ext) => path.join(akar, 'aset-sumber', `${nama}.${ext}`))
    .find((f) => existsSync(f));
}

async function olah(nama) {
  const sumber = cariSumber(nama);
  if (!sumber) {
    console.log(`Lewati ${nama}: aset-sumber/${nama}.(png|jpg|jpeg|webp) tidak ada.`);
    return null;
  }
  const { pose, skalaHarapan } = TARGET[nama];
  const { data, W, lab } = await bacaLabel(sumber);
  const kom = urutkanBaris(cariObjek(W, lab), W.tinggi, pose.length > 3);
  if (kom.length !== pose.length) {
    throw new Error(`${nama}: ditemukan ${kom.length} pose, seharusnya ${pose.length}.`);
  }
  const harapan = skalaHarapan * (W.lebar / 1536);
  const hasil = {};
  const grids = [];
  for (let i = 0; i < pose.length; i++) {
    const p = olahPose(lab, W, kom[i], harapan);
    const b = bersihkan(p.grid);
    const t = pangkas(b.grid);
    const info = {
      s: Number(p.s.toFixed(2)),
      lebar: t.grid[0].length,
      tinggi: t.grid.length,
      dibuang: b.dibuang,
    };
    console.log(`${nama}/${pose[i]}:`, info);
    const ujung = [];
    for (let y = kom[i].y0; y < kom[i].y1; y++) {
      for (let x = kom[i].x0; x < kom[i].x1; x++) {
        const j = (y * W.lebar + x) * 3;
        const r = data[j];
        const g = data[j + 1];
        const bb = data[j + 2];
        if (r > 215 && g > 110 && g < 200 && bb < 90) ujung.push([x, y]);
      }
    }
    let titikUjung = null;
    if (ujung.length > 0) {
      const ux = ujung.reduce((n, u) => n + u[0], 0) / ujung.length;
      const uy = ujung.reduce((n, u) => n + u[1], 0) / ujung.length;
      titikUjung = [Math.floor((ux - p.ox) / p.s) - t.x0, Math.floor((uy - p.oy) / p.s) - t.y0];
    }
    hasil[pose[i]] = { baris: keTeks(t.grid), ujung: titikUjung, piksel: ujung.length };
    grids.push(t.grid);
  }
  await pratinjau(path.join(akar, 'aset-sumber', 'bahan', `hasil-${nama}.png`), grids, 10);
  return hasil;
}

const keluaran = {
  palet: Object.fromEntries(paletNama.map(([, hex], i) => [KODE[i], hex])),
};
for (const nama of Object.keys(TARGET)) {
  const h = await olah(nama);
  if (h) keluaran[nama] = h;
}
const berkas = path.join(akar, 'src', 'adegan', 'sprite', 'pose-gambar.json');
writeFileSync(berkas, JSON.stringify(keluaran, null, 2) + '\n');
console.log(`Tersimpan: ${path.relative(akar, berkas)}`);
