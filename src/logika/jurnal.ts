import type { Suasana } from '@/tipe';

export interface EntriJurnal {
  teks: string;
  suasana: Suasana | null;
  diubah: number;
}

export type DataJurnal = Record<string, EntriJurnal>;

export const MAKS_JURNAL = 5000;
export const JUMLAH_RIWAYAT = 14;
export const PANJANG_CUPLIKAN = 40;

export function hitungKata(teks: string): number {
  const bersih = teks.trim();
  return bersih ? bersih.split(/\s+/).length : 0;
}

export function cuplikan(teks: string): string {
  const rata = teks.replace(/\s+/g, ' ').trim();
  return rata.length > PANJANG_CUPLIKAN ? `${rata.slice(0, PANJANG_CUPLIKAN)}…` : rata;
}

export function terapkanPerubahan(
  data: DataJurnal,
  tanggal: string,
  patch: Partial<Pick<EntriJurnal, 'teks' | 'suasana'>>,
  sekarang: number,
): DataJurnal {
  const lama = data[tanggal];
  const teks = (patch.teks ?? lama?.teks ?? '').slice(0, MAKS_JURNAL);
  const suasana = patch.suasana === undefined ? (lama?.suasana ?? null) : patch.suasana;
  const baru = { ...data };
  if (teks === '' && suasana === null) {
    delete baru[tanggal];
    return baru;
  }
  baru[tanggal] = { teks, suasana, diubah: sekarang };
  return baru;
}

export function riwayat(
  data: DataJurnal,
  n = JUMLAH_RIWAYAT,
): { tanggal: string; entri: EntriJurnal }[] {
  return Object.keys(data)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, n)
    .map((tanggal) => ({ tanggal, entri: data[tanggal] }));
}
