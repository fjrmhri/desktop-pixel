import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { SpriteGrid } from '../src/adegan/sprite/format';
import { SPRITE_KARAKTER } from '../src/adegan/sprite/karakter';
import { SPRITE_KUCING } from '../src/adegan/sprite/kucing';
import { gambarSampul, UKURAN_SAMPUL } from '../src/adegan/sampulMusik';
import { test, tungguSiap } from './bantuan';

const KELUARAN = path.join('aset-sumber', 'bahan');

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

const LEBAR = 1536;
const TINGGI = 864;

interface Sel {
  grid: SpriteGrid;
  animasi: string;
  frame: number;
}

async function tulisLembar(berkas: string, sel: Sel[], kolom: number, skala: number) {
  const baris = Math.ceil(sel.length / kolom);
  const w = sel[0].grid.lebar * skala;
  const h = sel[0].grid.tinggi * skala;
  const jarakX = Math.floor((LEBAR - kolom * w) / (kolom + 1));
  const jarakY = Math.floor((TINGGI - baris * h) / (baris + 1));
  const lapisan = await Promise.all(
    sel.map(async ({ grid, animasi, frame }, i) => {
      const data = Buffer.alloc(grid.lebar * grid.tinggi * 4);
      grid.animasi[animasi].frame[frame].forEach((b, y) => {
        for (let x = 0; x < grid.lebar; x++) {
          const hex = b[x] === '.' ? '#FF00FF' : grid.palet[b[x]];
          const j = (y * grid.lebar + x) * 4;
          data[j] = parseInt(hex.slice(1, 3), 16);
          data[j + 1] = parseInt(hex.slice(3, 5), 16);
          data[j + 2] = parseInt(hex.slice(5, 7), 16);
          data[j + 3] = 255;
        }
      });
      const input = await sharp(data, {
        raw: { width: grid.lebar, height: grid.tinggi, channels: 4 },
      })
        .resize(w, h, { kernel: 'nearest' })
        .png()
        .toBuffer();
      return {
        input,
        left: jarakX + (i % kolom) * (w + jarakX),
        top: jarakY + Math.floor(i / kolom) * (h + jarakY),
      };
    }),
  );
  await sharp({ create: { width: LEBAR, height: TINGGI, channels: 3, background: '#FF00FF' } })
    .composite(lapisan)
    .png()
    .toFile(berkas);
}

test('ekspor bahan peningkatan gambar: pose kunci karakter dan kucing', async () => {
  mkdirSync(KELUARAN, { recursive: true });
  const k = SPRITE_KARAKTER;
  await tulisLembar(
    path.join(KELUARAN, 'karakter-pose.png'),
    [
      { grid: k, animasi: 'kerja', frame: 0 },
      { grid: k, animasi: 'istirahat', frame: 0 },
      { grid: k, animasi: 'istirahat', frame: 3 },
    ],
    3,
    8,
  );
  const c = SPRITE_KUCING;
  await tulisLembar(
    path.join(KELUARAN, 'kucing-pose.png'),
    [
      { grid: c, animasi: 'diam', frame: 0 },
      { grid: c, animasi: 'jalan', frame: 0 },
      { grid: c, animasi: 'lompat', frame: 1 },
      { grid: c, animasi: 'duduk', frame: 0 },
      { grid: c, animasi: 'tidur', frame: 0 },
    ],
    3,
    12,
  );
});

function kanvasPalsu(ukuran: number) {
  const data = Buffer.alloc(ukuran * ukuran * 4);
  let warna = '#000000';
  const ctx = {
    imageSmoothingEnabled: false,
    set fillStyle(w: string) {
      warna = w;
    },
    get fillStyle() {
      return warna;
    },
    clearRect() {
      data.fill(0);
    },
    fillRect(x: number, y: number, w: number, h: number) {
      for (let yy = Math.max(0, y); yy < Math.min(ukuran, y + h); yy++) {
        for (let xx = Math.max(0, x); xx < Math.min(ukuran, x + w); xx++) {
          const j = (yy * ukuran + xx) * 4;
          data[j] = parseInt(warna.slice(1, 3), 16);
          data[j + 1] = parseInt(warna.slice(3, 5), 16);
          data[j + 2] = parseInt(warna.slice(5, 7), 16);
          data[j + 3] = 255;
        }
      }
    },
  };
  return { ctx, data };
}

test('ekspor bahan peningkatan gambar: sampul musik', async () => {
  mkdirSync(KELUARAN, { recursive: true });
  const sisi = 384;
  const lapisan = [];
  const genre = ['chill', 'jazzy', 'sleepy'] as const;
  for (let baris = 0; baris < 2; baris++) {
    for (let kolom = 0; kolom < 3; kolom++) {
      const { ctx, data } = kanvasPalsu(UKURAN_SAMPUL);
      gambarSampul(ctx as unknown as CanvasRenderingContext2D, genre[kolom], baris + 1);
      const input = await sharp(data, {
        raw: { width: UKURAN_SAMPUL, height: UKURAN_SAMPUL, channels: 4 },
      })
        .resize(sisi, sisi, { kernel: 'nearest' })
        .png()
        .toBuffer();
      lapisan.push({ input, left: 96 + kolom * (sisi + 96), top: 32 + baris * (sisi + 32) });
    }
  }
  await sharp({ create: { width: LEBAR, height: TINGGI, channels: 3, background: '#FF00FF' } })
    .composite(lapisan)
    .png()
    .toFile(path.join(KELUARAN, 'sampul-musik.png'));
});

test('ekspor bahan peningkatan gambar: ruangan dan palet', async ({ page }) => {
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
