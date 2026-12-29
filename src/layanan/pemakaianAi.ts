import { ALAMAT_PEMBACA, uraiPemakaian } from '@/logika/pemakaianAi';
import { usePemakaianAi } from '@/penyimpanan/pemakaianAi';

const BATAS_MS = 60_000;

/** Meminta data ke pembaca lokal di komputer ini. Tidak ada data yang dikirim keluar. */
export async function muatPemakaianAi(): Promise<void> {
  const { memuat } = usePemakaianAi.getState();
  if (memuat) return;
  usePemakaianAi.setState({ memuat: true });
  try {
    const r = await fetch(ALAMAT_PEMBACA, {
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(BATAS_MS),
    });
    const data = r.ok ? uraiPemakaian(await r.json()) : null;
    usePemakaianAi.setState(data ? { data, galat: false } : { galat: true });
  } catch {
    usePemakaianAi.setState({ galat: true });
  } finally {
    usePemakaianAi.setState({ memuat: false });
  }
}
