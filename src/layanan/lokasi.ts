import type { Kota } from '@/penyimpanan/pengaturan';

export interface LokasiAktif {
  lat: number;
  lon: number;
  label: string;
  izinDitolak: boolean;
}

export const PEKANBARU: Kota = { nama: 'Pekanbaru', lat: 0.5167, lon: 101.45, label: 'Pekanbaru' };
const BATAS_WAKTU_MS = 10_000;

function posisiGps(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), BATAS_WAKTU_MS);
    const selesai = (hasil: { lat: number; lon: number } | null) => {
      clearTimeout(timer);
      resolve(hasil);
    };
    try {
      if (!navigator.geolocation) return selesai(null);
      navigator.geolocation.getCurrentPosition(
        (p) => selesai({ lat: p.coords.latitude, lon: p.coords.longitude }),
        () => selesai(null),
        { timeout: BATAS_WAKTU_MS, maximumAge: 30 * 60_000 },
      );
    } catch {
      selesai(null);
    }
  });
}

export async function tentukanLokasi(
  mode: 'otomatis' | 'kota',
  kota: Kota | null,
): Promise<LokasiAktif> {
  if (mode === 'kota' && kota) {
    return { lat: kota.lat, lon: kota.lon, label: kota.label, izinDitolak: false };
  }
  const gps = await posisiGps();
  if (gps) return { ...gps, label: 'Lokasi Anda', izinDitolak: false };
  return { lat: PEKANBARU.lat, lon: PEKANBARU.lon, label: PEKANBARU.label, izinDitolak: true };
}
