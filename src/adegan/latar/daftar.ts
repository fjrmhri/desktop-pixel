import type { FaseWaktu, IdLatar } from '@/tipe';

export interface Kotak {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Lentera {
  x: number;
  y: number;
  warna: string;
  /** Berdiri di lantai, tidak ikut berayun. */
  diam?: boolean;
}

/** Tiang pagar teras untuk bayangan di lantai. */
export interface Pagar {
  awal: number;
  jarak: number;
  lebar: number;
}

export type JenisPartikel = 'kelopak' | 'daun' | 'camar';

export interface KonfigLatar {
  /** Area pemandangan yang terkena langit dan cuaca; sisanya teras beratap. */
  bukaan: Kotak;
  /** Batas bawah gradasi langit. */
  horison: number;
  /** Baris pertama permukaan air; null bila tidak ada air. */
  air: number | null;
  pagar: Pagar;
  matahari: Record<Exclude<FaseWaktu, 'malam'>, [number, number]>;
  bulan: [number, number];
  lentera: Lentera[];
  partikel: JenisPartikel;
  /** Mulut cangkir atau teko yang mengepul. */
  uap: [number, number][];
}

export const DAFTAR_LATAR: IdLatar[] = ['fuji', 'kyoto', 'amalfi', 'venesia', 'kamar'];

export const NAMA_LATAR: Record<IdLatar, string> = {
  fuji: 'Gunung Fuji',
  kyoto: 'Gang Kyoto',
  amalfi: 'Pesisir Amalfi',
  venesia: 'Kanal Venesia',
  kamar: 'Kamar kota',
};

const BUKAAN: Kotak = { x: 0, y: 0, w: 480, h: 202 };

export const KONFIG_LATAR: Record<Exclude<IdLatar, 'kamar'>, KonfigLatar> = {
  fuji: {
    bukaan: BUKAAN,
    horison: 134,
    air: 133,
    pagar: { awal: 12, jarak: 38, lebar: 6 },
    matahari: { pagi: [286, 84], siang: [282, 34], sore: [148, 92] },
    bulan: [286, 44],
    lentera: [
      { x: 100, y: 24, warna: '#FF8A4A' },
      { x: 384, y: 24, warna: '#FF8A4A' },
    ],
    partikel: 'kelopak',
    uap: [
      [72, 194],
      [83, 199],
      [45, 199],
    ],
  },
  kyoto: {
    bukaan: BUKAAN,
    horison: 126,
    air: null,
    pagar: { awal: 0, jarak: 25, lebar: 20 },
    matahari: { pagi: [300, 66], siang: [306, 36], sore: [176, 76] },
    bulan: [306, 42],
    lentera: [
      { x: 100, y: 27, warna: '#FFC766' },
      { x: 384, y: 27, warna: '#FFC766' },
      { x: 20, y: 198, warna: '#FFD79A', diam: true },
    ],
    partikel: 'daun',
    uap: [],
  },
  amalfi: {
    bukaan: BUKAAN,
    horison: 110,
    air: 109,
    pagar: { awal: 1, jarak: 10, lebar: 5 },
    matahari: { pagi: [232, 82], siang: [214, 34], sore: [150, 88] },
    bulan: [214, 40],
    lentera: [],
    partikel: 'camar',
    uap: [],
  },
  venesia: {
    bukaan: BUKAAN,
    horison: 126,
    air: 126,
    pagar: { awal: 4, jarak: 9, lebar: 3 },
    matahari: { pagi: [292, 76], siang: [178, 40], sore: [200, 92] },
    bulan: [180, 44],
    lentera: [
      { x: 92, y: 30, warna: '#FFB98A' },
      { x: 388, y: 30, warna: '#FFB98A' },
    ],
    partikel: 'camar',
    uap: [[56, 211]],
  },
};

export function latarSah(nilai: unknown): IdLatar {
  return DAFTAR_LATAR.includes(nilai as IdLatar) ? (nilai as IdLatar) : 'fuji';
}

export function latarBerikutnya(kini: IdLatar): IdLatar {
  return DAFTAR_LATAR[(DAFTAR_LATAR.indexOf(kini) + 1) % DAFTAR_LATAR.length];
}
