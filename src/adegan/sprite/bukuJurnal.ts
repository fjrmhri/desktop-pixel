import { PALET } from '../palet';
import { Papan, type SpriteGrid } from './format';

export const LEBAR_BUKU = 18;
export const TINGGI_BUKU = 11;

function garis(p: Papan, x0: number, y0: number, x1: number, y1: number, c: string) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    p.titik(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
  }
}

function buku(): string[] {
  const p = new Papan(LEBAR_BUKU, TINGGI_BUKU);
  p.kotak(1, 1, 16, 7, 'm');
  p.kotak(3, 1, 14, 1, 'M');
  p.kotak(16, 2, 1, 6, 'w');
  p.kotak(1, 1, 2, 8, 'w');
  for (let y = 2; y < 8; y += 2) p.titik(2, y, 'p');
  p.kotak(3, 8, 14, 1, 'c');
  p.kotak(3, 9, 14, 1, 'p');
  p.kotak(1, 9, 2, 1, 'w');
  p.kotak(13, 1, 1, 9, 'n');
  p.titik(8, 2, 'g');
  p.kotak(7, 3, 3, 1, 'g');
  p.titik(8, 4, 'g');
  p.kotak(10, 9, 1, 2, 'r');
  p.titik(11, 10, 'r');
  garis(p, 5, 7, 11, 4, 'g');
  p.titik(6, 6, 'c');
  p.titik(9, 5, 'c');
  p.titik(4, 7, 'n');
  p.titik(12, 4, 'k');
  p.garisLuar('o');
  return p.baris();
}

export const SPRITE_BUKU_JURNAL: SpriteGrid = {
  lebar: LEBAR_BUKU,
  tinggi: TINGGI_BUKU,
  palet: {
    o: PALET.hitam,
    m: PALET.marun,
    M: PALET.merahTua,
    w: PALET.bata,
    c: PALET.cahaya,
    p: PALET.pasir,
    g: PALET.emas,
    n: PALET.dinding,
    r: PALET.merah,
    k: PALET.abu,
  },
  animasi: { diam: { fps: 1, frame: [buku()] } },
};
