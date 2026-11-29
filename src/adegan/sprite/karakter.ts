import { Papan, type SpriteGrid } from './format';

const PALET_KARAKTER: Record<string, string> = {
  o: '#110F17',
  h: '#151429',
  H: '#2B1D44',
  t: '#4C7887',
  T: '#7E9EA9',
  s: '#AC684C',
  S: '#954B3F',
  b: '#283E5D',
  B: '#395B70',
  m: '#623146',
  M: '#792D40',
  w: '#18273B',
  r: '#F0CB87',
  e: '#ECB040',
  E: '#F7E3A1',
};

interface OpsiFrame {
  d: number;
  kd: number;
  lenganKiri: number;
  lenganKanan: number;
  rokok: 'tidak' | 'naik' | 'turun';
  hisap: boolean;
}

interface HasilFrame {
  baris: string[];
  anchor: Record<string, [number, number]>;
}

function gambarFrame(o: OpsiFrame): HasilFrame {
  const p = new Papan(48, 72);
  const { d, kd } = o;
  const hd = d + kd;

  p.kotak(23, 58 + d, 2, 8 - d, 'w');
  p.kotak(11, 66, 26, 2, 'w');
  for (const x of [10, 22, 35]) p.kotak(x, 68, 3, 3, 'w');

  p.kotak(13, 24 + d, 22, 14, 'b');
  p.kotak(15, 22 + d, 18, 2, 'b');
  p.kotak(19, 21 + d, 10, 3, 'B');
  p.titik(13, 24 + d, '.');
  p.titik(34, 24 + d, '.');

  p.kotak(21, 17 + hd, 6, 5, 's');
  p.kotak(21, 17 + hd, 6, 1, 'S');

  p.elips(24, 10 + hd, 8, 9, 'h');
  p.kotak(19, 4 + hd, 3, 2, 'H');
  p.kotak(24, 3 + hd, 5, 1, 'H');
  p.kotak(22, 6 + hd, 1, 2, 'H');

  p.kotak(14, 8 + hd, 3, 7, 't');
  p.kotak(31, 8 + hd, 3, 7, 't');
  p.kotak(14, 8 + hd, 1, 7, 'T');
  p.kotak(33, 8 + hd, 1, 7, 'T');
  p.kotak(16, 2 + hd, 16, 1, 't');
  p.kotak(15, 3 + hd, 1, 5, 't');
  p.kotak(32, 3 + hd, 1, 5, 't');

  const ax = o.lenganKiri;
  p.kotak(9 + ax, 26 + d, 5, 12, 'b');
  p.kotak(8 + ax, 36 + d, 4, 8, 'b');
  p.kotak(9 + ax, 26 + d, 1, 12, 'B');
  p.kotak(8 + ax, 44 + d, 4, 3, 's');

  const bx = o.lenganKanan;
  const anchor: Record<string, [number, number]> = { kepala: [24, 2 + hd] };

  if (o.rokok === 'naik') {
    p.kotak(35, 26 + d, 5, 7, 'b');
    p.kotak(36, 17 + d, 5, 10, 'b');
    p.kotak(36, 17 + d, 1, 10, 'B');
    p.kotak(36, 13 + d, 5, 4, 's');
    p.kotak(41, 10 + d, 1, 3, 'r');
    p.titik(41, 9 + d, o.hisap ? 'E' : 'e');
    anchor.ujungRokok = [41, 9 + d];
  } else {
    p.kotak(35 + bx, 26 + d, 5, 12, 'b');
    p.kotak(36 + bx, 36 + d, 4, 8, 'b');
    p.kotak(39 + bx, 26 + d, 1, 12, 'B');
    p.kotak(36 + bx, 44 + d, 4, 3, 's');
    if (o.rokok === 'turun') {
      p.kotak(41 + bx, 41 + d, 1, 3, 'r');
      p.titik(41 + bx, 40 + d, 'e');
      anchor.ujungRokok = [41 + bx, 40 + d];
    }
  }

  p.kotak(12, 34 + d, 24, 24, 'm');
  p.titik(12, 34 + d, '.');
  p.titik(35, 34 + d, '.');
  p.titik(12, 57 + d, '.');
  p.titik(35, 57 + d, '.');
  p.kotak(12, 35 + d, 1, 21, 'M');
  p.kotak(14, 34 + d, 20, 1, 'M');
  p.kotak(23, 38 + d, 2, 16, 'M');
  p.kotak(9, 44 + d, 4, 2, 'm');
  p.kotak(35, 44 + d, 4, 2, 'm');

  p.garisLuar('o');
  return { baris: p.baris(), anchor };
}

const KERJA: OpsiFrame[] = [
  { d: 0, kd: 0, lenganKiri: 0, lenganKanan: 1, rokok: 'tidak', hisap: false },
  { d: 0, kd: 0, lenganKiri: 1, lenganKanan: 0, rokok: 'tidak', hisap: false },
  { d: 0, kd: 1, lenganKiri: 0, lenganKanan: 1, rokok: 'tidak', hisap: false },
  { d: 0, kd: 0, lenganKiri: 1, lenganKanan: 0, rokok: 'tidak', hisap: false },
];

const ISTIRAHAT: OpsiFrame[] = [
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'naik', hisap: false },
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'naik', hisap: true },
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'naik', hisap: true },
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'turun', hisap: false },
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'turun', hisap: false },
  { d: 2, kd: 0, lenganKiri: 0, lenganKanan: 0, rokok: 'turun', hisap: false },
];

function bangunAnimasi(daftar: OpsiFrame[], fps: number) {
  const hasil = daftar.map(gambarFrame);
  return {
    fps,
    frame: hasil.map((h) => h.baris),
    anchor: hasil.map((h) => h.anchor),
  };
}

export const SPRITE_KARAKTER: SpriteGrid = {
  lebar: 48,
  tinggi: 72,
  palet: PALET_KARAKTER,
  animasi: {
    kerja: bangunAnimasi(KERJA, 6),
    istirahat: bangunAnimasi(ISTIRAHAT, 3),
  },
};
