import type { StatePomodoro } from './pomodoro';
import { tambahHari, tanggalLokal, uraiTanggal } from './tanggal';

export interface StatistikHari {
  fokusMs: number;
  sesi: number;
  tugas: number;
}

export type DataStatistik = Record<string, StatistikHari>;

export interface Segmen {
  mulai: number;
  akhir: number;
}

const KOSONG: StatistikHari = { fokusMs: 0, sesi: 0, tugas: 0 };

export function tambahKe(
  data: DataStatistik,
  tanggal: string,
  delta: Partial<StatistikHari>,
): DataStatistik {
  const lama = data[tanggal] ?? KOSONG;
  const baru: StatistikHari = {
    fokusMs: Math.max(0, lama.fokusMs + (delta.fokusMs ?? 0)),
    sesi: Math.max(0, lama.sesi + (delta.sesi ?? 0)),
    tugas: Math.max(0, lama.tugas + (delta.tugas ?? 0)),
  };
  return { ...data, [tanggal]: baru };
}

/** Rentang fokus yang sedang berjalan; `sisaMs` saat berjalan adalah sisa ketika timer dimulai. */
export function segmenFokus(
  s: Pick<StatePomodoro, 'mode' | 'berjalan' | 'sisaMs' | 'selesaiPada' | 'modeUji'>,
  sekarang: number,
): Segmen | null {
  if (!s.berjalan || s.selesaiPada === null || s.mode !== 'fokus' || s.modeUji) return null;
  const mulai = s.selesaiPada - s.sisaMs;
  const akhir = Math.min(sekarang, s.selesaiPada);
  return akhir > mulai ? { mulai, akhir } : null;
}

/** Sesi yang melewati tengah malam dibagi ke tanggalnya masing-masing. */
export function tambahSegmen(data: DataStatistik, segmen: Segmen | null): DataStatistik {
  if (!segmen) return data;
  let hasil = data;
  let mulai = segmen.mulai;
  while (mulai < segmen.akhir) {
    const tanggal = tanggalLokal(new Date(mulai));
    const batas = Math.min(segmen.akhir, uraiTanggal(tambahHari(tanggal, 1)).getTime());
    hasil = tambahKe(hasil, tanggal, { fokusMs: batas - mulai });
    mulai = batas;
  }
  return hasil;
}

/** Hari aktif: minimal satu sesi fokus tuntas atau satu tugas selesai. */
export function hariAktif(h: StatistikHari | undefined): boolean {
  return !!h && (h.sesi > 0 || h.tugas > 0);
}

/** Hari ini yang belum aktif tidak memutus streak. */
export function streakSekarang(data: DataStatistik, hariIni: string): number {
  let tanggal = hariAktif(data[hariIni]) ? hariIni : tambahHari(hariIni, -1);
  let jumlah = 0;
  while (hariAktif(data[tanggal])) {
    jumlah++;
    tanggal = tambahHari(tanggal, -1);
  }
  return jumlah;
}

export function streakTerpanjang(data: DataStatistik): number {
  let terpanjang = 0;
  let jumlah = 0;
  let berikutnya = '';
  for (const tanggal of Object.keys(data).sort()) {
    if (!hariAktif(data[tanggal])) continue;
    jumlah = tanggal === berikutnya ? jumlah + 1 : 1;
    berikutnya = tambahHari(tanggal, 1);
    terpanjang = Math.max(terpanjang, jumlah);
  }
  return terpanjang;
}

export function rentangHari(
  data: DataStatistik,
  hariIni: string,
  jumlah: number,
): (StatistikHari & { tanggal: string })[] {
  return Array.from({ length: jumlah }, (_, i) => {
    const tanggal = tambahHari(hariIni, i - jumlah + 1);
    return { tanggal, ...(data[tanggal] ?? KOSONG) };
  });
}

export function formatDurasi(ms: number): string {
  const menit = Math.floor(ms / 60_000);
  if (menit < 60) return `${menit} mnt`;
  const sisa = menit % 60;
  return `${Math.floor(menit / 60)} jam${sisa ? ` ${sisa} mnt` : ''}`;
}

const angka = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

/** Membuang entri rusak dari penyimpanan atau berkas cadangan. */
export function bersihkanData(isi: unknown): DataStatistik {
  if (typeof isi !== 'object' || isi === null || Array.isArray(isi)) return {};
  const hasil: DataStatistik = {};
  for (const [tanggal, h] of Object.entries(isi as Record<string, Partial<StatistikHari> | null>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || typeof h !== 'object' || h === null) continue;
    if (tanggalLokal(uraiTanggal(tanggal)) !== tanggal) continue;
    hasil[tanggal] = { fokusMs: angka(h.fokusMs), sesi: angka(h.sesi), tugas: angka(h.tugas) };
  }
  return hasil;
}
