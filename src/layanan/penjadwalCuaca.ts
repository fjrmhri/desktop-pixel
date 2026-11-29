import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { tentukanLokasi } from './lokasi';
import { ambilCuaca, kunciLokasi } from './openMeteo';

const SEGAR_MS = 15 * 60_000;
const ULANG_GAGAL_MS = 30_000;

let sedangMuat = false;
let pengulang: ReturnType<typeof setTimeout> | null = null;

export async function perbaruiCuaca(paksa = false, percobaan = 0): Promise<void> {
  if (sedangMuat) return;
  const toko = useCuacaStore.getState();
  const { lokasi } = usePengaturan.getState();
  sedangMuat = true;
  toko.setStatus('memuat');
  try {
    const l = await tentukanLokasi(lokasi.mode, lokasi.kota);
    toko.setIzinDitolak(l.izinDitolak);
    const kunci = kunciLokasi(l.lat, l.lon);
    const sekarang = useCuacaStore.getState();
    if (
      !paksa &&
      sekarang.kunci === kunci &&
      sekarang.diambilPada !== null &&
      Date.now() - sekarang.diambilPada < SEGAR_MS &&
      sekarang.data
    ) {
      toko.setStatus('diam');
      return;
    }
    const data = await ambilCuaca(l.lat, l.lon, l.label);
    useCuacaStore.getState().simpan(kunci, data);
  } catch {
    useCuacaStore.getState().setStatus('gagal');
    if (percobaan === 0) {
      if (pengulang) clearTimeout(pengulang);
      pengulang = setTimeout(() => {
        void perbaruiCuaca(true, 1);
      }, ULANG_GAGAL_MS);
    }
  } finally {
    sedangMuat = false;
  }
}

export function mulaiPenjadwalCuaca(): () => void {
  void perbaruiCuaca();
  const interval = setInterval(() => void perbaruiCuaca(true), SEGAR_MS);
  const terlihat = () => {
    if (document.visibilityState !== 'visible') return;
    const { diambilPada } = useCuacaStore.getState();
    if (diambilPada === null || Date.now() - diambilPada > SEGAR_MS) void perbaruiCuaca(true);
  };
  document.addEventListener('visibilitychange', terlihat);
  const batalLokasi = usePengaturan.subscribe((baru, lama) => {
    if (baru.lokasi !== lama.lokasi) void perbaruiCuaca(true);
  });
  return () => {
    clearInterval(interval);
    if (pengulang) clearTimeout(pengulang);
    document.removeEventListener('visibilitychange', terlihat);
    batalLokasi();
  };
}
