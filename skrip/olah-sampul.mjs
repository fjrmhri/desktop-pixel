import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
  urutkanBaris,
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
const kotak = urutkanBaris(cariObjek(W, lab, 200), W.tinggi, true);
if (kotak.length !== 6) {
  console.error(`Ditemukan ${kotak.length} sampul, seharusnya 6 (3 kolom genre x 2 baris).`);
  process.exit(1);
}

const keluaran = path.join(akar, 'public', 'aset', 'sampul');
mkdirSync(keluaran, { recursive: true });
const harapan = SKALA_HARAPAN * (W.lebar / 1536);
const berkas = [];
const grids = [];
for (let i = 0; i < 6; i++) {
  const genre = GENRE[i % 3];
  const varian = Math.floor(i / 3) + 1;
  const p = olahPose(lab, W, kotak[i], harapan);
  const { grid } = pangkas(p.grid);
  const lebar = grid[0].length;
  const tinggi = grid.length;
  const data = Buffer.alloc(lebar * tinggi * 4);
  grid.forEach((r, y) =>
    r.forEach((l, x) => {
      if (l === TRANSPARAN) return;
      const j = (y * lebar + x) * 4;
      [data[j], data[j + 1], data[j + 2]] = palet[l];
      data[j + 3] = 255;
    }),
  );
  const nama = `${genre}-${varian}.png`;
  await sharp(data, { raw: { width: lebar, height: tinggi, channels: 4 } })
    .png()
    .toFile(path.join(keluaran, nama));
  berkas.push(nama);
  grids.push(grid);
  console.log(`${nama}: ${lebar}x${tinggi} piksel (skala ${p.s.toFixed(2)})`);
}

await pratinjau(path.join(akar, 'aset-sumber', 'bahan', 'hasil-sampul.png'), grids, 4);
const daftar = path.join(akar, 'public', 'aset', 'daftar-aset.json');
const lama = existsSync(daftar) ? JSON.parse(readFileSync(daftar, 'utf8')) : {};
writeFileSync(daftar, JSON.stringify({ ...lama, sampul: berkas.sort() }) + '\n');
console.log('Daftar aset diperbarui.');
