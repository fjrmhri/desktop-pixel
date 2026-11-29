import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { test, tungguSiap } from './bantuan';

const KELUARAN = path.join('aset-sumber', 'ai');

test.skip(
  process.env.npm_lifecycle_event !== 'aset:ekspor',
  'Hanya dijalankan lewat npm run aset:ekspor',
);

async function tulisPalet(berkas: string) {
  const palet = JSON.parse(readFileSync('src/adegan/palet.json', 'utf8')) as Record<string, string>;
  const entri = Object.entries(palet);
  const kolom = 6;
  const sel = 160;
  const baris = Math.ceil(entri.length / kolom);
  const kotak = entri
    .map(([nama, hex], i) => {
      const x = (i % kolom) * sel;
      const y = Math.floor(i / kolom) * sel;
      const terang = parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) > 300;
      const teks = terang ? '#110F17' : '#F0E6CF';
      return `<rect x="${x}" y="${y}" width="${sel}" height="${sel}" fill="${hex}"/>
<text x="${x + 10}" y="${y + sel - 34}" font-family="monospace" font-size="22" fill="${teks}">${hex}</text>
<text x="${x + 10}" y="${y + sel - 10}" font-family="monospace" font-size="16" fill="${teks}">${nama}</text>`;
    })
    .join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${kolom * sel}" height="${baris * sel}">${kotak}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(berkas);
}

test('ekspor bahan Nano Banana: ruangan dan palet', async ({ page }) => {
  mkdirSync(KELUARAN, { recursive: true });
  await page.goto('/?debug=1&ekspor=ruangan&widget=0&beku=1&fase=siang&cuaca=cerah&seed=1');
  await tungguSiap(page);
  const dataUrl = await page
    .locator('[data-siap] canvas')
    .evaluate((k) => (k as HTMLCanvasElement).toDataURL('image/png'));
  const png = Buffer.from(dataUrl.split(',')[1], 'base64');
  await sharp(png).toFile(path.join(KELUARAN, 'ruangan-1x.png'));
  await sharp(png)
    .resize(1920, 1080, { kernel: 'nearest' })
    .toFile(path.join(KELUARAN, 'ruangan-4x.png'));
  await tulisPalet(path.join(KELUARAN, 'palet.png'));
});
