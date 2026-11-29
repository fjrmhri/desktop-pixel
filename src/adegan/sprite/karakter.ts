import { PALET } from '../palet';
import type { SpriteGrid } from './format';
import { geser, pasangPiksel, tempatkan, warnai, type Baris } from './olahGrid';
import data from './pose-gambar.json';

export const LEBAR_KARAKTER = 48;
export const TINGGI_KARAKTER = 72;

const PALET_POSE: Record<string, string> = data.palet;
const kode = (hex: string) =>
  Object.keys(PALET_POSE).find((k) => PALET_POSE[k].toUpperCase() === hex.toUpperCase()) ?? '.';

const KULIT = new Set([kode(PALET.kulit), kode(PALET.bataMerah)]);
const KURSI = new Set([kode(PALET.merahTua), kode(PALET.bataTerang)]);
const KERTAS_ROKOK = [
  PALET.teal1,
  PALET.teal2,
  PALET.teal3,
  PALET.tealTerang,
  PALET.hujan,
  PALET.abu,
]
  .map(kode)
  .reduce<Record<string, string>>((p, k) => ({ ...p, [k]: kode(PALET.cahaya) }), {});

interface PoseMentah {
  baris: string[];
  ujung: number[] | null;
}

interface PoseTerpasang {
  baris: Baris;
  ujung: [number, number] | null;
  atas: number;
}

function pasang(p: PoseMentah): PoseTerpasang {
  const w = p.baris[0].length;
  const h = p.baris.length;
  let kiri = w;
  let kanan = -1;
  for (const b of p.baris.slice(h - 6, h - 1)) {
    for (let x = 0; x < w; x++) {
      if (b[x] === '.') continue;
      kiri = Math.min(kiri, x);
      kanan = Math.max(kanan, x);
    }
  }
  const pusat = (kiri + kanan + 1) / 2;
  const dx = Math.min(Math.max(Math.round(LEBAR_KARAKTER / 2 - pusat), 0), LEBAR_KARAKTER - w);
  const dy = TINGGI_KARAKTER - h;
  const baris = tempatkan(p.baris, LEBAR_KARAKTER, TINGGI_KARAKTER, dx, dy);
  const ujung: [number, number] | null = p.ujung ? [p.ujung[0] + dx, p.ujung[1] + dy] : null;
  const atas = baris.findIndex((b) => /[^.]/.test(b));
  return { baris, ujung, atas };
}

function barisLeher(b: Baris): number {
  for (let y = 12; y < b.length; y++) if ([...b[y]].some((c) => KULIT.has(c))) return y;
  return 20;
}

function tepiKursi(b: Baris): [number, number] {
  const r = b[Math.round(TINGGI_KARAKTER * 0.55)];
  const x = [...r].map((c, i) => (KURSI.has(c) ? i : -1)).filter((i) => i >= 0);
  return x.length ? [x[0], x[x.length - 1]] : [12, 36];
}

function rokok(p: PoseTerpasang, terang: boolean): Baris {
  if (!p.ujung) return p.baris;
  const [ux, uy] = p.ujung;
  const sekitar = { x0: ux - 2, y0: uy - 2, x1: ux + 3, y1: uy + 3 };
  const kertas = warnai(p.baris, KERTAS_ROKOK, sekitar);
  return pasangPiksel(kertas, ux, uy, kode(terang ? PALET.cahaya : PALET.lampu));
}

function kepalaTurun(b: Baris): Baris {
  return geser(b, { x0: 0, y0: 0, x1: LEBAR_KARAKTER, y1: barisLeher(b) }, 0, 1);
}

const kerja = pasang(data.karakter.kerja);
const merokok = pasang(data.karakter.merokok);
const bersandar = pasang(data.karakter.bersandar);

function framesKerja(): Baris[] {
  const b = kerja.baris;
  const leher = barisLeher(b);
  const [kiri, kanan] = tepiKursi(b);
  const bawahLengan = Math.round(TINGGI_KARAKTER * 0.61);
  return [
    b,
    geser(b, { x0: 0, y0: leher + 1, x1: kiri, y1: bawahLengan }, 0, -1),
    kepalaTurun(b),
    geser(b, { x0: kanan + 1, y0: leher + 1, x1: LEBAR_KARAKTER, y1: bawahLengan }, 0, -1),
  ];
}

function anchor(p: PoseTerpasang, turun = 0): Record<string, [number, number]> {
  const hasil: Record<string, [number, number]> = {
    kepala: [LEBAR_KARAKTER / 2, p.atas + 2 + turun],
  };
  if (p.ujung) hasil.ujungRokok = [p.ujung[0], p.ujung[1]];
  return hasil;
}

export const SPRITE_KARAKTER: SpriteGrid = {
  lebar: LEBAR_KARAKTER,
  tinggi: TINGGI_KARAKTER,
  palet: PALET_POSE,
  animasi: {
    kerja: {
      fps: 6,
      frame: framesKerja(),
      anchor: [anchor(kerja), anchor(kerja), anchor(kerja, 1), anchor(kerja)],
    },
    istirahat: {
      fps: 3,
      frame: [
        rokok(merokok, false),
        rokok(merokok, true),
        rokok(merokok, true),
        rokok(bersandar, false),
        rokok(bersandar, false),
        kepalaTurun(rokok(bersandar, false)),
      ],
      anchor: [
        anchor(merokok),
        anchor(merokok),
        anchor(merokok),
        anchor(bersandar),
        anchor(bersandar),
        anchor(bersandar, 1),
      ],
    },
  },
};
