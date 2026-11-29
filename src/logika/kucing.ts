import { rentang, type Acak } from '@/adegan/acak';

export type StateKucing = 'diam' | 'jalan' | 'duduk' | 'tidur' | 'reaksi' | 'lompat';
export type Lantai = 'lantai' | 'meja';

export interface Titik {
  x: number;
  y: number;
}

export interface Lompatan {
  dari: Titik;
  ke: Titik;
  keLantai: Lantai;
}

export type Rencana = 'naikMeja' | 'turunMeja' | 'tidurKasur' | null;

export interface Kucing {
  state: StateKucing;
  x: number;
  y: number;
  lantai: Lantai;
  arah: 1 | -1;
  sisa: number;
  waktu: number;
  target: Titik | null;
  rencana: Rencana;
  lompat: Lompatan | null;
}

export interface DuniaKucing {
  lantai: { minX: number; maxX: number; minY: number; maxY: number };
  meja: { minX: number; maxX: number; y: number };
  titikNaik: number[];
  kasur: number[];
}

export const KECEPATAN_KUCING = 18;
export const DURASI_REAKSI = 1.2;
export const DURASI_LOMPAT = 0.6;
export const TINGGI_LOMPAT = 14;
const JARAK_MIN = 40;

const batasi = (n: number, min: number, maks: number) => Math.min(maks, Math.max(min, n));

export function buatKucing(acak: Acak, awal: Titik): Kucing {
  return {
    state: 'diam',
    x: awal.x,
    y: awal.y,
    lantai: 'lantai',
    arah: 1,
    sisa: rentang(acak, 3, 6),
    waktu: 0,
    target: null,
    rencana: null,
    lompat: null,
  };
}

function keDiam(k: Kucing, acak: Acak): Kucing {
  return { ...k, state: 'diam', sisa: rentang(acak, 3, 6), waktu: 0, target: null, rencana: null };
}

function jalanKe(k: Kucing, target: Titik, rencana: Rencana): Kucing {
  const dx = target.x - k.x;
  return {
    ...k,
    state: 'jalan',
    target,
    rencana,
    waktu: 0,
    sisa: 0,
    arah: Math.abs(dx) > 0.5 ? (dx > 0 ? 1 : -1) : k.arah,
  };
}

function titikAcakLantai(k: Kucing, d: DuniaKucing, acak: Acak): Titik {
  const l = d.lantai;
  let terbaik: Titik = { x: l.minX, y: l.minY };
  let jarakTerbaik = -1;
  for (let i = 0; i < 8; i++) {
    const t = {
      x: Math.round(rentang(acak, l.minX, l.maxX)),
      y: Math.round(rentang(acak, l.minY, l.maxY)),
    };
    const jarak = Math.hypot(t.x - k.x, t.y - k.y);
    if (jarak >= JARAK_MIN) return t;
    if (jarak > jarakTerbaik) {
      jarakTerbaik = jarak;
      terbaik = t;
    }
  }
  return terbaik;
}

function mulaiTidur(k: Kucing, acak: Acak): Kucing {
  return {
    ...k,
    state: 'tidur',
    sisa: rentang(acak, 10, 25),
    waktu: 0,
    target: null,
    rencana: null,
  };
}

function pilihBerikutnya(k: Kucing, d: DuniaKucing, acak: Acak): Kucing {
  const r = acak();
  if (k.lantai === 'meja') {
    if (r < 0.35) return jalanKe(k, { x: d.titikNaik[0], y: d.meja.y }, 'turunMeja');
    if (r < 0.55) {
      const x = Math.round(rentang(acak, d.meja.minX, d.meja.maxX));
      return jalanKe(k, { x, y: d.meja.y }, null);
    }
    if (r < 0.75) return { ...k, state: 'duduk', sisa: rentang(acak, 5, 10), waktu: 0 };
    return mulaiTidur(k, acak);
  }
  if (r < 0.45) return jalanKe(k, titikAcakLantai(k, d, acak), null);
  if (r < 0.6) return { ...k, state: 'duduk', sisa: rentang(acak, 5, 10), waktu: 0 };
  if (r < 0.75) {
    if (acak() < 0.35) return jalanKe(k, { x: d.kasur[0], y: d.kasur[1] }, 'tidurKasur');
    return mulaiTidur(k, acak);
  }
  return jalanKe(k, { x: d.titikNaik[0], y: d.titikNaik[1] }, 'naikMeja');
}

function mulaiLompat(k: Kucing, ke: Titik, keLantai: Lantai): Kucing {
  return {
    ...k,
    state: 'lompat',
    waktu: 0,
    sisa: DURASI_LOMPAT,
    target: null,
    rencana: null,
    lompat: { dari: { x: k.x, y: k.y }, ke, keLantai },
  };
}

function sampai(k: Kucing, d: DuniaKucing, acak: Acak): Kucing {
  if (k.rencana === 'naikMeja') return mulaiLompat(k, { x: k.x, y: d.meja.y }, 'meja');
  if (k.rencana === 'turunMeja') {
    return mulaiLompat(k, { x: d.titikNaik[0], y: d.titikNaik[1] }, 'lantai');
  }
  if (k.rencana === 'tidurKasur') return mulaiTidur(k, acak);
  return keDiam(k, acak);
}

export function langkahKucing(k: Kucing, dt: number, acak: Acak, d: DuniaKucing): Kucing {
  const waktu = k.waktu + dt;
  if (k.state === 'lompat' && k.lompat) {
    if (waktu < DURASI_LOMPAT) return { ...k, waktu };
    const { ke, keLantai } = k.lompat;
    return keDiam({ ...k, x: ke.x, y: ke.y, lantai: keLantai, lompat: null }, acak);
  }
  if (k.state === 'jalan') {
    const t = k.target ?? { x: k.x, y: k.y };
    const dx = t.x - k.x;
    const dy = t.y - k.y;
    const jarak = Math.hypot(dx, dy);
    const gerak = KECEPATAN_KUCING * dt;
    if (jarak <= gerak) return sampai({ ...k, x: t.x, y: t.y }, d, acak);
    let x = k.x + (dx / jarak) * gerak;
    let y = k.y + (dy / jarak) * gerak;
    if (k.lantai === 'lantai') {
      if (k.rencana === null) {
        x = batasi(x, d.lantai.minX, d.lantai.maxX);
        y = batasi(y, d.lantai.minY, d.lantai.maxY);
      }
    } else {
      x = batasi(x, d.meja.minX, d.meja.maxX);
      y = d.meja.y;
    }
    const arah: 1 | -1 = Math.abs(dx) > 0.5 ? (dx > 0 ? 1 : -1) : k.arah;
    return { ...k, x, y, waktu, arah };
  }
  const sisa = k.sisa - dt;
  if (sisa > 0) return { ...k, sisa, waktu };
  if (k.state === 'diam') return pilihBerikutnya({ ...k, waktu: 0 }, d, acak);
  return keDiam(k, acak);
}

export function reaksiKucing(k: Kucing): Kucing {
  if (k.state === 'lompat') return k;
  return { ...k, state: 'reaksi', sisa: DURASI_REAKSI, waktu: 0, target: null, rencana: null };
}

export function posisiGambar(k: Kucing): Titik {
  if (k.state !== 'lompat' || !k.lompat) return { x: k.x, y: k.y };
  const f = Math.min(1, k.waktu / DURASI_LOMPAT);
  const { dari, ke } = k.lompat;
  return {
    x: dari.x + (ke.x - dari.x) * f,
    y: dari.y + (ke.y - dari.y) * f - Math.sin(Math.PI * f) * TINGGI_LOMPAT,
  };
}
