import type { WarnaAgenda } from '@/tipe';
import { tanggalLokal } from './tanggal';

export interface SelHari {
  tanggal: string;
  hari: number;
  bulanIni: boolean;
}

export function gridBulan(tahun: number, bulan: number): SelHari[] {
  const pertama = new Date(tahun, bulan, 1);
  const geser = (pertama.getDay() + 6) % 7;
  const sel: SelHari[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(tahun, bulan, 1 - geser + i);
    sel.push({ tanggal: tanggalLokal(d), hari: d.getDate(), bulanIni: d.getMonth() === bulan });
  }
  return sel;
}

export interface ItemAgenda {
  id: string;
  tanggal: string;
  jam: string | null;
  judul: string;
  warna: WarnaAgenda;
}

export function urutkanAgenda<T extends Pick<ItemAgenda, 'jam'>>(daftar: T[]): T[] {
  const berjam = daftar
    .filter((a) => a.jam)
    .sort((a, b) => (a.jam as string).localeCompare(b.jam as string));
  const tanpa = daftar.filter((a) => !a.jam);
  return [...berjam, ...tanpa];
}

export function agendaPada(daftar: ItemAgenda[], tanggal: string): ItemAgenda[] {
  return urutkanAgenda(daftar.filter((a) => a.tanggal === tanggal));
}

export function petaWarnaAgenda(daftar: ItemAgenda[]): Map<string, WarnaAgenda> {
  const per = new Map<string, ItemAgenda[]>();
  for (const a of daftar) {
    const l = per.get(a.tanggal) ?? [];
    l.push(a);
    per.set(a.tanggal, l);
  }
  const hasil = new Map<string, WarnaAgenda>();
  for (const [t, l] of per) hasil.set(t, urutkanAgenda(l)[0].warna);
  return hasil;
}
