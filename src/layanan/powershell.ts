import {
  ALAMAT_POWERSHELL,
  PESAN_MENUNGGU_IZIN,
  PESAN_TANPA_PROGRAM,
  pesanPowershell,
} from '@/logika/powershell';
import { useToast } from '@/penyimpanan/toast';

/** Program baru menjawab setelah izin administrator dijawab; Windows menunggu sampai 2 menit. */
const BATAS_MS = 150_000;
const JEDA_PETUNJUK_MS = 1500;
const KELOMPOK = 'powershell';
let berjalan = false;

/** Meminta program Pemakaian AI di komputer ini membuka PowerShell admin di folder pilihannya. */
export async function bukaPowershell(): Promise<void> {
  const tampilkan = (pesan: string) => useToast.getState().tampilkan(pesan, undefined, KELOMPOK);
  if (berjalan) return tampilkan(PESAN_MENUNGGU_IZIN);
  berjalan = true;
  const petunjuk = setTimeout(() => tampilkan(PESAN_MENUNGGU_IZIN), JEDA_PETUNJUK_MS);
  let pesan: string;
  try {
    const r = await fetch(ALAMAT_POWERSHELL, {
      method: 'POST',
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(BATAS_MS),
    });
    pesan = pesanPowershell(r.status, await r.json().catch(() => null));
  } catch {
    pesan = PESAN_TANPA_PROGRAM;
  } finally {
    clearTimeout(petunjuk);
    berjalan = false;
  }
  tampilkan(pesan);
}
