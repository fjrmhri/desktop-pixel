import { Papan, type SpriteGrid } from './format';

const KAKI: [number, number][] = [
  [-1, 1],
  [0, 0],
  [1, -1],
  [0, 0],
];

function kepalaDanLeher(p: Papan, ry = 3.5, rx = 3) {
  p.elips(9, 5, rx, ry, 'a');
  p.kotak(8, 8, 2, 2, 'a');
}

function mantel(frame: number): string[] {
  const p = new Papan(18, 44);
  kepalaDanLeher(p);
  const goyang = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  for (let y = 9; y < 39; y++) {
    const w = 8 + Math.floor((y - 9) / 6);
    const sway = y >= 30 ? goyang : 0;
    p.kotak(Math.round(9 - w / 2) + sway, y, w, 1, 'a');
  }
  const [a, b] = KAKI[frame];
  p.kotak(6 + a, 38, 2, 6, 'a');
  p.kotak(10 + b, 38, 2, 6, 'a');
  return p.baris();
}

function dengan(frame: number): string[] {
  const p = new Papan(18, 44);
  kepalaDanLeher(p);
  p.kotak(5, 9, 8, 24, 'a');
  const ayun = KAKI[frame][0];
  p.kotak(3 + ayun, 11, 2, 11, 'a');
  p.kotak(14, 24 + ayun, 3, 7, 'a');
  p.kotak(13, 21, 1, 4, 'a');
  const [a, b] = KAKI[frame];
  p.kotak(6 + a, 32, 2, 12, 'a');
  p.kotak(10 + b, 32, 2, 12, 'a');
  return p.baris();
}

function berkerudung(frame: number): string[] {
  const p = new Papan(18, 44);
  p.elips(9, 6, 4, 4, 'a');
  p.kotak(7, 9, 5, 2, 'a');
  p.kotak(4, 10, 10, 20, 'a');
  const [a, b] = KAKI[frame];
  p.kotak(5 + a, 30, 3, 14, 'a');
  p.kotak(10 + b, 30, 3, 14, 'a');
  p.kotak(2 - a, 13, 2, 9, 'a');
  return p.baris();
}

export function buatSpritePejalanKaki(varian: 0 | 1 | 2, warna: string): SpriteGrid {
  const pembuat = [mantel, dengan, berkerudung][varian];
  return {
    lebar: 18,
    tinggi: 44,
    palet: { a: warna },
    animasi: { jalan: { fps: 6, frame: [0, 1, 2, 3].map(pembuat) } },
  };
}

export function buatSpritePayung(warna: string): SpriteGrid {
  const p = new Papan(20, 8);
  p.elips(10, 8, 10, 7, 'u');
  p.kotak(0, 7, 20, 1, 'u');
  for (const x of [0, 4, 9, 14, 19]) p.titik(x, 7, '.');
  p.kotak(0, 0, 20, 1, '.');
  return {
    lebar: 20,
    tinggi: 8,
    palet: { u: warna },
    animasi: { diam: { fps: 1, frame: [p.baris()] } },
  };
}
