import { uraiKontribusi } from '@/logika/kontribusi';
import { useKontribusi } from '@/penyimpanan/kontribusi';

const ALAMAT = '/api/kontribusi';
const WAKTU_HABIS_MS = 15_000;
const SEGAR_MS = 30 * 60_000;
const JEDA_GAGAL_MS = 5 * 60_000;
const JEDA_CEK_MS = 60_000;

let memuat = false;
let cobaLagi = 0;

async function perbaruiKontribusi(): Promise<void> {
  const umur = Date.now() - useKontribusi.getState().diambilPada;
  // Umur negatif berarti jam komputer pernah dimundurkan.
  if (memuat || Date.now() < cobaLagi || (umur >= 0 && umur < SEGAR_MS)) return;
  memuat = true;
  try {
    const r = await fetch(ALAMAT, { signal: AbortSignal.timeout(WAKTU_HABIS_MS) });
    const data = r.ok ? uraiKontribusi(await r.json()) : null;
    if (!data) throw new Error('jawaban tidak dikenal');
    useKontribusi.setState({ data, diambilPada: Date.now(), galat: false });
  } catch {
    cobaLagi = Date.now() + JEDA_GAGAL_MS;
    useKontribusi.setState({ galat: true });
  } finally {
    memuat = false;
  }
}

/** Berjalan hanya selama widget ditampilkan. */
export function mulaiPenjadwalKontribusi(): () => void {
  const segarkan = () => {
    if (document.visibilityState === 'visible') void perbaruiKontribusi();
  };
  segarkan();
  const interval = setInterval(segarkan, JEDA_CEK_MS);
  document.addEventListener('visibilitychange', segarkan);
  return () => {
    clearInterval(interval);
    document.removeEventListener('visibilitychange', segarkan);
  };
}
