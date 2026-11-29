import type { FaseWaktu } from '@/tipe';

const MENIT = 60_000;
const JAM = 60 * MENIT;
const HARI = 24 * JAM;

function faseJamPerangkat(d: Date): FaseWaktu {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m >= 5 * 60 + 30 && m < 9 * 60) return 'pagi';
  if (m >= 9 * 60 && m < 16 * 60 + 30) return 'siang';
  if (m >= 16 * 60 + 30 && m < 18 * 60 + 45) return 'sore';
  return 'malam';
}

export function hitungFaseWaktu(
  sekarangMs: number,
  terbitMs?: number | null,
  terbenamMs?: number | null,
): FaseWaktu {
  if (terbitMs == null || terbenamMs == null) return faseJamPerangkat(new Date(sekarangMs));
  const k = Math.floor((sekarangMs - (terbitMs - 30 * MENIT)) / HARI);
  const terbit = terbitMs + k * HARI;
  const terbenam = terbenamMs + k * HARI;
  if (sekarangMs >= terbit - 30 * MENIT && sekarangMs < terbit + 3 * JAM) return 'pagi';
  if (sekarangMs >= terbit + 3 * JAM && sekarangMs < terbenam - 90 * MENIT) return 'siang';
  if (sekarangMs >= terbenam - 90 * MENIT && sekarangMs < terbenam + 30 * MENIT) return 'sore';
  return 'malam';
}
