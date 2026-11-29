import { rentang, type Acak } from '@/adegan/acak';

export type StateKucing = 'diam' | 'jalan' | 'duduk' | 'tidur' | 'reaksi';

export interface Kucing {
  state: StateKucing;
  x: number;
  arah: 1 | -1;
  sisa: number;
  waktu: number;
  target: number | null;
}

export interface BatasKucing {
  minX: number;
  maxX: number;
}

export const KECEPATAN_KUCING = 18;
export const DURASI_REAKSI = 1.2;
const JARAK_MIN = 40;

export function buatKucing(acak: Acak, xAwal = 240): Kucing {
  return { state: 'diam', x: xAwal, arah: 1, sisa: rentang(acak, 3, 6), waktu: 0, target: null };
}

function keDiam(k: Kucing, acak: Acak): Kucing {
  return { ...k, state: 'diam', sisa: rentang(acak, 3, 6), waktu: 0, target: null };
}

function pilihTarget(x: number, batas: BatasKucing, acak: Acak): number | null {
  const kiri = x - JARAK_MIN - batas.minX;
  const kanan = batas.maxX - (x + JARAK_MIN);
  if (kiri <= 0 && kanan <= 0) return null;
  const ke =
    kiri <= 0 ? 'kanan' : kanan <= 0 ? 'kiri' : acak() < kiri / (kiri + kanan) ? 'kiri' : 'kanan';
  return ke === 'kiri'
    ? Math.round(batas.minX + acak() * kiri)
    : Math.round(x + JARAK_MIN + acak() * kanan);
}

function mulaiBerikutnya(k: Kucing, batas: BatasKucing, acak: Acak): Kucing {
  const r = acak();
  if (r < 0.6) {
    const target = pilihTarget(k.x, batas, acak);
    if (target === null) return keDiam(k, acak);
    return { ...k, state: 'jalan', target, arah: target > k.x ? 1 : -1, waktu: 0, sisa: 0 };
  }
  if (r < 0.85) return { ...k, state: 'duduk', sisa: rentang(acak, 5, 10), waktu: 0, target: null };
  return { ...k, state: 'tidur', sisa: rentang(acak, 10, 25), waktu: 0, target: null };
}

export function langkahKucing(k: Kucing, dt: number, acak: Acak, batas: BatasKucing): Kucing {
  const waktu = k.waktu + dt;
  if (k.state === 'jalan') {
    const target = k.target ?? k.x;
    const gerak = KECEPATAN_KUCING * dt;
    const selisih = target - k.x;
    if (Math.abs(selisih) <= gerak) return keDiam({ ...k, x: target }, acak);
    const x = Math.min(batas.maxX, Math.max(batas.minX, k.x + Math.sign(selisih) * gerak));
    return { ...k, x, waktu, arah: selisih > 0 ? 1 : -1 };
  }
  const sisa = k.sisa - dt;
  if (sisa > 0) return { ...k, sisa, waktu };
  if (k.state === 'diam') return mulaiBerikutnya({ ...k, waktu: 0 }, batas, acak);
  return keDiam(k, acak);
}

export function reaksiKucing(k: Kucing): Kucing {
  return { ...k, state: 'reaksi', sisa: DURASI_REAKSI, waktu: 0, target: null };
}
