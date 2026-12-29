import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { hex } from './latar/pustaka.mjs';
import { animasiKarakter } from './sprite/karakter.mjs';
import { animasiKucing } from './sprite/kucing.mjs';
import { keGrid } from './sprite/lukis.mjs';

const KELUAR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/adegan/sprite');
const pratinjau = process.argv.find((a) => a.startsWith('--pratinjau='))?.split('=')[1];

for (const [nama, animasi] of [
  ['karakter', animasiKarakter()],
  ['kucing', animasiKucing()],
]) {
  writeFileSync(
    path.join(KELUAR, `${nama}-gambar.json`),
    `${JSON.stringify(keGrid(animasi), null, 1)}\n`,
  );
  if (!pratinjau) continue;
  const daftar = Object.values(animasi);
  const { lebar, tinggi } = daftar[0].frame[0].lembar;
  const kolom = Math.max(...daftar.map((a) => a.frame.length));
  const w = kolom * (lebar + 2);
  const h = daftar.length * (tinggi + 2);
  const px = Buffer.alloc(w * h * 3, 0x9a);
  daftar.forEach((a, b) =>
    a.frame.forEach(({ lembar }, i) => {
      for (let y = 0; y < tinggi; y++)
        for (let x = 0; x < lebar; x++) {
          const c = lembar.ambil(x, y);
          if (c) px.set(hex(c), ((b * (tinggi + 2) + y) * w + i * (lebar + 2) + x) * 3);
        }
    }),
  );
  await sharp(px, { raw: { width: w, height: h, channels: 3 } })
    .resize(w * 4, h * 4, { kernel: 'nearest' })
    .png()
    .toFile(path.join(pratinjau, `${nama}.png`));
}
