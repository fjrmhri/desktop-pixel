import { tanggalLokal } from './tanggal';

export const NAMA_APLIKASI = 'desktop-pixel';
export const VERSI_FORMAT = 1;
export const AWALAN_KUNCI = 'dp:';
export const KUNCI_DIKECUALIKAN = ['dp:cuaca', 'dp:github-data'];

export interface FileCadangan {
  aplikasi: string;
  versiFormat: number;
  diekspor: string;
  data: Record<string, string>;
}

export interface PenyimpananMirip {
  readonly length: number;
  key(indeks: number): string | null;
  getItem(kunci: string): string | null;
}

export function daftarKunci(s: PenyimpananMirip): string[] {
  const hasil: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && k.startsWith(AWALAN_KUNCI)) hasil.push(k);
  }
  return hasil;
}

export function buatCadangan(s: PenyimpananMirip, sekarang: Date): FileCadangan {
  const data: Record<string, string> = {};
  for (const k of daftarKunci(s)) {
    if (KUNCI_DIKECUALIKAN.includes(k)) continue;
    const nilai = s.getItem(k);
    if (nilai !== null) data[k] = nilai;
  }
  return {
    aplikasi: NAMA_APLIKASI,
    versiFormat: VERSI_FORMAT,
    diekspor: sekarang.toISOString(),
    data,
  };
}

export function namaFileCadangan(sekarang: Date): string {
  return `desktop-pixel-cadangan-${tanggalLokal(sekarang)}.json`;
}

function jsonValid(teks: string): boolean {
  try {
    JSON.parse(teks);
    return true;
  } catch {
    return false;
  }
}

export type HasilValidasi =
  { valid: true; data: Record<string, string> } | { valid: false; alasan: string };

export function validasiCadangan(isi: unknown): HasilValidasi {
  if (typeof isi !== 'object' || isi === null) return { valid: false, alasan: 'bukan objek' };
  const f = isi as Partial<FileCadangan>;
  if (f.aplikasi !== NAMA_APLIKASI) return { valid: false, alasan: 'aplikasi salah' };
  if (f.versiFormat !== VERSI_FORMAT) return { valid: false, alasan: 'versi format salah' };
  if (typeof f.data !== 'object' || f.data === null || Array.isArray(f.data)) {
    return { valid: false, alasan: 'data bukan objek' };
  }
  for (const [k, v] of Object.entries(f.data)) {
    if (!k.startsWith(AWALAN_KUNCI)) return { valid: false, alasan: `kunci asing: ${k}` };
    if (typeof v !== 'string' || !jsonValid(v))
      return { valid: false, alasan: `nilai tidak valid: ${k}` };
  }
  return { valid: true, data: f.data as Record<string, string> };
}

export function uraiFileCadangan(teks: string): HasilValidasi {
  try {
    return validasiCadangan(JSON.parse(teks));
  } catch {
    return { valid: false, alasan: 'bukan JSON' };
  }
}
