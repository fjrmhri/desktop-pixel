import type { Acak } from '../acak';
import type { KeadaanAdegan } from '@/tipe';

export interface Konteks {
  k: KeadaanAdegan;
  t: number;
  dt: number;
  gerak: boolean;
  acak: Acak;
  tanggalSeed: number;
}

export const lampuJalanMenyala = (k: KeadaanAdegan) =>
  k.fase === 'sore' || k.fase === 'malam' || k.kategori === 'hujan' || k.kategori === 'badai';

export const lampuGantungMenyala = (k: KeadaanAdegan) =>
  k.fase === 'malam' || k.kategori === 'badai';

export const lampuMejaMenyala = (k: KeadaanAdegan) =>
  k.redup ||
  k.latar !== 'kamar' ||
  k.fase === 'sore' ||
  k.fase === 'malam' ||
  k.kategori === 'hujan' ||
  k.kategori === 'badai';
