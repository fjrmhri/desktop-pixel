export interface InfoSistem {
  namaCpu: string | null;
  namaGpu: string | null;
  namaJaringan: string | null;
  cpu: number;
  gpu: number | null;
  /** Dalam MB; null bila Lively tidak bisa membaca total RAM. */
  ram: { terpakai: number; total: number } | null;
  /** Dalam byte per detik. */
  jaringan: { unduh: number; unggah: number } | null;
}

/** Lively mengirim data sekitar tiap detik; lewat dari ini data dianggap basi. */
export const BATAS_BASI_MS = 6000;

const angka = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null);
const teks = (s: unknown) => (typeof s === 'string' && s.trim() ? s.trim() : null);
const persen = (n: number) => Math.min(100, Math.round(n));

/** Mengurai data `livelySystemInformation`; mengembalikan null bila bentuknya tidak dikenal. */
export function uraiInfoSistem(mentah: unknown): InfoSistem | null {
  let d: Record<string, unknown>;
  try {
    d = typeof mentah === 'string' ? JSON.parse(mentah) : mentah;
  } catch {
    return null;
  }
  if (!d || typeof d !== 'object') return null;
  const cpu = angka(d.CurrentCpu);
  if (cpu === null) return null;

  const namaGpu = teks(d.NameGpu);
  const gpu = angka(d.CurrentGpu3D);
  const total = angka(d.TotalRam);
  const sisa = angka(d.CurrentRamAvail);
  const namaJaringan = teks(d.NameNetCard);
  const unduh = angka(d.CurrentNetDown);
  const unggah = angka(d.CurrentNetUp);
  return {
    namaCpu: teks(d.NameCpu),
    namaGpu,
    namaJaringan,
    cpu: persen(cpu),
    gpu: namaGpu && gpu !== null ? persen(gpu) : null,
    // Lively mengirim 0 saat pembacaan gagal; RAM tersisa 0 MB bukan angka nyata.
    ram: total && sisa ? { terpakai: Math.max(0, total - sisa), total } : null,
    jaringan: namaJaringan && unduh !== null && unggah !== null ? { unduh, unggah } : null,
  };
}

const desimal = (n: number, digit: number) =>
  n.toLocaleString('id-ID', { minimumFractionDigits: digit, maximumFractionDigits: digit });

export function formatGb(mb: number): string {
  return desimal(mb / 1024, 1);
}

export function formatLaju(bytePerDetik: number): string {
  const kb = bytePerDetik / 1024;
  if (kb < 1000) return `${desimal(kb, 0)} KB/s`;
  return `${desimal(kb / 1024, 1)} MB/s`;
}
