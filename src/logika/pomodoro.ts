import type { ModePomodoro } from '@/tipe';
import { tanggalLokal } from './tanggal';

export interface KonfigPomodoro {
  durasi: { fokus: number; istirahat: number; panjang: number };
  intervalPanjang: number;
  mulaiOtomatis: boolean;
}

export interface StatePomodoro {
  mode: ModePomodoro;
  berjalan: boolean;
  sisaMs: number;
  selesaiPada: number | null;
  sesiHariIni: { tanggal: string; jumlah: number };
  tugasFokusId: string | null;
  modeUji: boolean;
}

export interface PeristiwaSelesai {
  dari: ModePomodoro;
  ke: ModePomodoro;
  terlambatMs: number;
}

export const DURASI_UJI_MS = 10_000;
export const BATAS_TERLAMBAT_MS = 60_000;

export function durasiMs(mode: ModePomodoro, konfig: KonfigPomodoro, modeUji: boolean): number {
  return modeUji ? DURASI_UJI_MS : konfig.durasi[mode] * 60_000;
}

export function stateAwal(konfig: KonfigPomodoro, sekarang: number): StatePomodoro {
  return {
    mode: 'fokus',
    berjalan: false,
    sisaMs: durasiMs('fokus', konfig, false),
    selesaiPada: null,
    sesiHariIni: { tanggal: tanggalLokal(new Date(sekarang)), jumlah: 0 },
    tugasFokusId: null,
    modeUji: false,
  };
}

export function sisaSekarang(s: StatePomodoro, sekarang: number): number {
  if (s.berjalan && s.selesaiPada !== null) return Math.max(0, s.selesaiPada - sekarang);
  return s.sisaMs;
}

export function jumlahSesi(s: StatePomodoro, hariIni: string): number {
  return s.sesiHariIni.tanggal === hariIni ? s.sesiHariIni.jumlah : 0;
}

export function mulai(s: StatePomodoro, sekarang: number, konfig: KonfigPomodoro): StatePomodoro {
  if (s.berjalan) return s;
  const sisa = s.sisaMs > 0 ? s.sisaMs : durasiMs(s.mode, konfig, s.modeUji);
  return { ...s, berjalan: true, sisaMs: sisa, selesaiPada: sekarang + sisa };
}

export function jeda(s: StatePomodoro, sekarang: number): StatePomodoro {
  if (!s.berjalan) return s;
  return { ...s, berjalan: false, sisaMs: sisaSekarang(s, sekarang), selesaiPada: null };
}

export function ulang(s: StatePomodoro, konfig: KonfigPomodoro): StatePomodoro {
  return {
    ...s,
    berjalan: false,
    selesaiPada: null,
    sisaMs: durasiMs(s.mode, konfig, s.modeUji),
  };
}

export function gantiMode(
  s: StatePomodoro,
  mode: ModePomodoro,
  konfig: KonfigPomodoro,
): StatePomodoro {
  if (s.berjalan) return s;
  return { ...s, mode, sisaMs: durasiMs(mode, konfig, s.modeUji) };
}

export function alihModeUji(s: StatePomodoro, konfig: KonfigPomodoro): StatePomodoro {
  if (s.berjalan) return s;
  const modeUji = !s.modeUji;
  return { ...s, modeUji, sisaMs: durasiMs(s.mode, konfig, modeUji) };
}

export function terapkanDurasi(s: StatePomodoro, konfig: KonfigPomodoro): StatePomodoro {
  if (s.berjalan) return s;
  return { ...s, sisaMs: durasiMs(s.mode, konfig, s.modeUji) };
}

export function periksaSelesai(
  s: StatePomodoro,
  sekarang: number,
  konfig: KonfigPomodoro,
): { state: StatePomodoro; peristiwa: PeristiwaSelesai | null } {
  if (!s.berjalan || s.selesaiPada === null || sekarang < s.selesaiPada) {
    return { state: s, peristiwa: null };
  }
  const terlambatMs = sekarang - s.selesaiPada;
  const hariIni = tanggalLokal(new Date(sekarang));
  let sesi = s.sesiHariIni.tanggal === hariIni ? s.sesiHariIni : { tanggal: hariIni, jumlah: 0 };
  let ke: ModePomodoro;
  if (s.mode === 'fokus') {
    sesi = { tanggal: hariIni, jumlah: sesi.jumlah + 1 };
    ke = sesi.jumlah % konfig.intervalPanjang === 0 ? 'panjang' : 'istirahat';
  } else {
    ke = 'fokus';
  }
  const durasi = durasiMs(ke, konfig, s.modeUji);
  const state: StatePomodoro = {
    ...s,
    mode: ke,
    sesiHariIni: sesi,
    berjalan: konfig.mulaiOtomatis,
    sisaMs: durasi,
    selesaiPada: konfig.mulaiOtomatis ? sekarang + durasi : null,
  };
  return { state, peristiwa: { dari: s.mode, ke, terlambatMs } };
}

export function judulDokumen(s: StatePomodoro, sekarang: number): string {
  if (!s.berjalan) return 'Desktop Pixel';
  const total = Math.ceil(sisaSekarang(s, sekarang) / 1000);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  const nama =
    s.mode === 'fokus' ? 'Fokus' : s.mode === 'istirahat' ? 'Istirahat' : 'Istirahat panjang';
  return `▶ ${mm}:${ss} · ${nama} — Desktop Pixel`;
}

export function formatSisa(ms: number): string {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
