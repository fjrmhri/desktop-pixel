import { ALAMAT_GAME, PESAN_TANPA_PROGRAM, pesanGame } from '@/logika/game';
import { useToast } from '@/penyimpanan/toast';

const BATAS_MS = 30_000;
let berjalan = false;

/** Meminta program Pemakaian AI di komputer ini membuka game yang terdaftar di sana. */
export async function bukaGame(): Promise<void> {
  if (berjalan) return;
  berjalan = true;
  let pesan: string;
  try {
    const r = await fetch(ALAMAT_GAME, {
      method: 'POST',
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(BATAS_MS),
    });
    pesan = pesanGame(r.status, await r.json().catch(() => null));
  } catch {
    pesan = PESAN_TANPA_PROGRAM;
  } finally {
    berjalan = false;
  }
  useToast.getState().tampilkan(pesan);
}
