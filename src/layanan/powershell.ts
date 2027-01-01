import { ALAMAT_POWERSHELL, PESAN_TANPA_PROGRAM, pesanPowershell } from '@/logika/powershell';
import { useToast } from '@/penyimpanan/toast';

/** Program baru menjawab setelah izin administrator dijawab; Windows menunggu sampai 2 menit. */
const BATAS_MS = 150_000;
let berjalan = false;

/** Meminta program Pemakaian AI di komputer ini membuka PowerShell admin di folder pilihannya. */
export async function bukaPowershell(): Promise<void> {
  if (berjalan) return;
  berjalan = true;
  let pesan: string | null;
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
    berjalan = false;
  }
  if (pesan) useToast.getState().tampilkan(pesan);
}
