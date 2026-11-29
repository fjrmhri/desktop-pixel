import { Papan, type SpriteGrid } from './format';

const PALET_KUCING: Record<string, string> = {
  o: '#613E31',
  b: '#C7853F',
  s: '#AC684C',
  c: '#F0CB87',
  e: '#110F17',
};

type PosisiKaki = [number, number, number, number];

function berdiri(ekor: number, kaki: PosisiKaki, dy = 0, panjangKaki = 3): string[] {
  const p = new Papan(24, 16);
  const ekorSegmen: [number, number][][] = [
    [
      [2, 7],
      [1, 6],
      [0, 5],
      [0, 4],
      [1, 3],
    ],
    [
      [2, 7],
      [1, 7],
      [0, 6],
      [0, 5],
      [0, 4],
    ],
  ];
  for (const [x, y] of ekorSegmen[ekor]) p.titik(x, y + dy, 'b');
  p.elips(10, 8 + dy, 7, 3, 'b');
  p.elips(18, 6 + dy, 4, 3.5, 'b');
  p.kotak(16, 2 + dy, 1, 2, 'b');
  p.kotak(20, 2 + dy, 1, 2, 'b');
  kaki.forEach((x) => {
    p.kotak(x, 11 + dy, 2, panjangKaki, 'b');
    p.kotak(x, 11 + dy + panjangKaki - 1, 2, 1, 'c');
  });
  p.kotak(6, 10 + dy, 8, 1, 'c');
  for (const [x, y] of [
    [6, 5],
    [9, 5],
    [12, 5],
    [8, 6],
    [11, 6],
  ])
    p.titik(x, y + dy, 's');
  p.titik(20, 5 + dy, 'e');
  p.titik(22, 6 + dy, 'c');
  p.garisLuar('o');
  return p.baris();
}

function duduk(ekor: number): string[] {
  const p = new Papan(24, 16);
  p.elips(10, 10, 4, 5, 'b');
  p.elips(13, 5, 4, 3.5, 'b');
  p.kotak(11, 1, 1, 2, 'b');
  p.kotak(15, 1, 1, 2, 'b');
  p.kotak(14, 12, 5, 2, 'b');
  p.titik(19, 11 + ekor, 'b');
  p.titik(19, 12 + ekor, 'b');
  p.kotak(12, 8, 2, 7, 'c');
  p.kotak(7, 6, 1, 7, 's');
  p.kotak(9, 6, 1, 6, 's');
  p.titik(15, 4, 'e');
  p.titik(17, 5, 'c');
  p.garisLuar('o');
  return p.baris();
}

function tidur(napas: number): string[] {
  const p = new Papan(24, 16);
  p.elips(11, 11, 9, 3.5 + napas * 0.7, 'b');
  p.elips(17, 11, 4, 3, 'b');
  p.kotak(15, 7, 1, 2, 'b');
  p.kotak(19, 7, 1, 2, 'b');
  p.kotak(3, 13, 5, 1, 's');
  for (const x of [6, 9, 12]) p.titik(x, 8 - napas, 's');
  p.kotak(18, 10, 2, 1, 'e');
  p.kotak(6, 14, 10, 1, 'c');
  p.garisLuar('o');
  return p.baris();
}

const JALAN: PosisiKaki[] = [
  [4, 7, 14, 17],
  [5, 8, 13, 16],
  [6, 9, 12, 15],
  [5, 8, 13, 16],
];

export const SPRITE_KUCING: SpriteGrid = {
  lebar: 24,
  tinggi: 16,
  palet: PALET_KUCING,
  animasi: {
    diam: { fps: 6, frame: [berdiri(0, [4, 7, 14, 17]), berdiri(1, [4, 7, 14, 17])] },
    jalan: { fps: 6, frame: JALAN.map((k, i) => berdiri(i % 2, k)) },
    duduk: { fps: 6, frame: [duduk(0), duduk(1)] },
    tidur: { fps: 2, frame: [tidur(0), tidur(1)] },
    lompat: {
      fps: 6,
      frame: [berdiri(0, [3, 6, 15, 18], 0, 2), berdiri(1, [1, 4, 17, 20], -1, 4)],
    },
    reaksi: {
      fps: 6,
      frame: [berdiri(0, [3, 6, 15, 18], -2, 2), berdiri(1, [2, 5, 16, 19], -3, 4)],
    },
  },
};
