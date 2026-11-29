import type { Genre } from '@/logika/musik';
import { buatAcak, bulat } from './acak';
import { cakram, kotak, type Ctx } from './gambar';
import { PALET } from './palet';

export const UKURAN_SAMPUL = 32;

const LANGIT_CHILL: [string, string, string, string][] = [
  [PALET.biru2, PALET.marun, PALET.jingga, PALET.lampu],
  [PALET.malam2, PALET.bataTerang, PALET.bataMerah, PALET.emas],
  [PALET.biru1, PALET.teal1, PALET.teal3, PALET.cahaya],
  [PALET.dindingUngu, PALET.merahTua, PALET.jingga, PALET.cahaya],
];

const LABEL_JAZZ = [PALET.merah, PALET.emas, PALET.teal2, PALET.daun1, PALET.jingga];
const LATAR_JAZZ = [PALET.marun, PALET.dindingUngu, PALET.biruTua1, PALET.bata];

function sampulChill(ctx: Ctx, n: number) {
  const [a, b, c, d] = LANGIT_CHILL[n % LANGIT_CHILL.length];
  const pita = [a, a, b, b, c, c, d];
  pita.forEach((w, i) => kotak(ctx, 0, i * 3, 32, 3, w));
  for (let x = 0; x < 32; x += 2) {
    kotak(ctx, x, 5, 1, 1, b);
    kotak(ctx, x + 1, 11, 1, 1, c);
  }
  const sx = 10 + ((n * 7) % 12);
  cakram(ctx, sx, 19, 5, PALET.cahaya);
  kotak(ctx, 0, 21, 32, 11, PALET.biru2);
  for (let y = 22; y < 32; y += 2) {
    const w = 10 - (y - 22);
    kotak(ctx, sx - w / 2, y, Math.max(2, w), 1, PALET.emas);
  }
  kotak(ctx, 0, 21, 32, 1, PALET.biru4);
  const px = n % 2 === 0 ? 4 : 25;
  kotak(ctx, px, 10, 1, 12, PALET.hitam);
  kotak(ctx, px + 1, 8, 1, 4, PALET.hitam);
  for (const [dx, dy, w] of [
    [-4, 8, 5],
    [1, 7, 5],
    [-3, 7, 2],
    [3, 9, 3],
  ] as const) {
    kotak(ctx, px + dx, dy, w, 1, PALET.hitam);
  }
}

function sampulJazzy(ctx: Ctx, n: number) {
  kotak(ctx, 0, 0, 32, 32, LATAR_JAZZ[n % LATAR_JAZZ.length]);
  for (let y = 0; y < 32; y += 4) kotak(ctx, 0, y, 32, 1, PALET.hitam);
  cakram(ctx, 18, 17, 12, PALET.hitam);
  for (const r of [10, 8, 6]) {
    cakram(ctx, 18, 17, r, PALET.malam1);
    cakram(ctx, 18, 17, r - 1, PALET.hitam);
  }
  cakram(ctx, 18, 17, 4, LABEL_JAZZ[n % LABEL_JAZZ.length]);
  kotak(ctx, 18, 17, 1, 1, PALET.cahaya);
  kotak(ctx, 13, 9, 3, 1, PALET.abu);
  const nx = 3;
  const ny = 4 + (n % 3) * 3;
  kotak(ctx, nx + 2, ny, 1, 6, PALET.cahaya);
  kotak(ctx, nx, ny + 5, 3, 2, PALET.cahaya);
  kotak(ctx, nx + 3, ny, 2, 1, PALET.cahaya);
  kotak(ctx, nx + 4, ny + 1, 1, 1, PALET.cahaya);
}

function sampulSleepy(ctx: Ctx, n: number) {
  const pita = [
    PALET.hitam,
    PALET.malam1,
    PALET.malam2,
    PALET.biruTua1,
    PALET.biruTua2,
    PALET.biru1,
  ];
  pita.forEach((w, i) => kotak(ctx, 0, Math.round((i * 32) / 6), 32, 6, w));
  const acak = buatAcak(500 + n);
  for (let i = 0; i < 14; i++) {
    kotak(
      ctx,
      bulat(acak, 0, 31),
      bulat(acak, 0, 20),
      1,
      1,
      i % 4 === 0 ? PALET.cahaya : PALET.teal3,
    );
  }
  const mx = 8 + (n % 4) * 4;
  cakram(ctx, mx, 9, 5, PALET.cahaya);
  cakram(ctx, mx + 3, 7, 4, PALET.malam2);
  for (const [cx, cy, r] of [
    [8, 26, 5],
    [15, 24, 6],
    [23, 26, 5],
    [28, 28, 4],
  ] as const) {
    cakram(ctx, cx, cy, r, PALET.biru3);
  }
  kotak(ctx, 0, 28, 32, 4, PALET.biru3);
  kotak(ctx, 3, 30, 26, 1, PALET.biru4);
  kotak(ctx, 22, 13, 3, 1, PALET.cahaya);
  kotak(ctx, 24, 14, 1, 1, PALET.cahaya);
  kotak(ctx, 22, 15, 3, 1, PALET.cahaya);
}

export function gambarSampul(ctx: Ctx, genre: Genre, nomor: number) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, UKURAN_SAMPUL, UKURAN_SAMPUL);
  if (genre === 'chill') sampulChill(ctx, nomor);
  else if (genre === 'jazzy') sampulJazzy(ctx, nomor);
  else sampulSleepy(ctx, nomor);
}
