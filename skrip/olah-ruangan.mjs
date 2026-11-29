import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sumber = ['png', 'jpg', 'jpeg', 'webp']
  .map((ext) => path.join(akar, 'aset-sumber', `ruangan-asli.${ext}`))
  .find((f) => existsSync(f));
const keluaran = path.join(akar, 'public', 'aset', 'ruangan.png');
const daftar = path.join(akar, 'public', 'aset', 'daftar-aset.json');

if (!sumber) {
  console.error(
    'Tidak ada aset-sumber/ruangan-asli.(png|jpg|jpeg|webp). Letakkan gambar sumber di sana lalu ulangi.',
  );
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(path.join(akar, 'src/adegan/manifest.json'), 'utf8'));
const palet = Object.values(
  JSON.parse(readFileSync(path.join(akar, 'src/adegan/palet.json'), 'utf8')),
).map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

const { lebar, tinggi } = manifest.stage;
const { data } = await sharp(sumber)
  .resize(lebar, tinggi, { fit: 'fill', kernel: 'lanczos3' })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const kaca = manifest.jendela.kaca;
let transparan = 0;
const dipakai = new Set();
for (let y = 0; y < tinggi; y++) {
  for (let x = 0; x < lebar; x++) {
    const i = (y * lebar + x) * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const dalamKaca = x >= kaca.x && x < kaca.x + kaca.w && y >= kaca.y && y < kaca.y + kaca.h;
    if (dalamKaca || (r > 200 && g < 80 && b > 200)) {
      data[i + 3] = 0;
      transparan++;
      continue;
    }
    let terbaik = 0;
    let jarakTerbaik = Infinity;
    palet.forEach((p, n) => {
      const d = 0.3 * (r - p[0]) ** 2 + 0.59 * (g - p[1]) ** 2 + 0.11 * (b - p[2]) ** 2;
      if (d < jarakTerbaik) {
        jarakTerbaik = d;
        terbaik = n;
      }
    });
    data[i] = palet[terbaik][0];
    data[i + 1] = palet[terbaik][1];
    data[i + 2] = palet[terbaik][2];
    data[i + 3] = 255;
    dipakai.add(terbaik);
  }
}

await sharp(data, { raw: { width: lebar, height: tinggi, channels: 4 } })
  .png()
  .toFile(keluaran);
const lama = existsSync(daftar) ? JSON.parse(readFileSync(daftar, 'utf8')) : {};
writeFileSync(daftar, JSON.stringify({ ...lama, ruangan: 'ruangan.png' }) + '\n');
console.log(`Selesai: ${transparan} piksel transparan, ${dipakai.size} warna terpakai.`);
