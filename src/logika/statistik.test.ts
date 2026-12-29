import { describe, expect, it } from 'vitest';
import {
  bersihkanData,
  formatDurasi,
  rentangHari,
  segmenFokus,
  streakSekarang,
  streakTerpanjang,
  tambahKe,
  tambahSegmen,
  type DataStatistik,
} from './statistik';

const MENIT = 60_000;
const waktu = (h: number, j: number, m: number) => new Date(2026, 11, h, j, m).getTime();
const aktif = { fokusMs: 0, sesi: 1, tugas: 0 };

describe('segmenFokus', () => {
  const timer = {
    mode: 'fokus' as const,
    berjalan: true,
    sisaMs: 25 * MENIT,
    selesaiPada: waktu(29, 10, 25),
    modeUji: false,
  };

  it('menghitung dari mulai sampai sekarang dan berhenti di waktu selesai', () => {
    expect(segmenFokus(timer, waktu(29, 10, 10))).toEqual({
      mulai: waktu(29, 10, 0),
      akhir: waktu(29, 10, 10),
    });
    expect(segmenFokus(timer, waktu(29, 18, 0))?.akhir).toBe(waktu(29, 10, 25));
  });

  it('mengabaikan istirahat, mode uji, dan timer yang berhenti', () => {
    const t = waktu(29, 10, 10);
    expect(segmenFokus({ ...timer, mode: 'istirahat' }, t)).toBeNull();
    expect(segmenFokus({ ...timer, modeUji: true }, t)).toBeNull();
    expect(segmenFokus({ ...timer, berjalan: false, selesaiPada: null }, t)).toBeNull();
  });
});

describe('pencatatan', () => {
  it('membagi sesi yang melewati tengah malam', () => {
    const d = tambahSegmen({}, { mulai: waktu(28, 23, 50), akhir: waktu(29, 0, 15) });
    expect(d['2026-12-28'].fokusMs).toBe(10 * MENIT);
    expect(d['2026-12-29'].fokusMs).toBe(15 * MENIT);
  });

  it('tidak pernah negatif dan tidak mengubah data lama', () => {
    const lama: DataStatistik = { '2026-12-29': { fokusMs: 5, sesi: 1, tugas: 0 } };
    expect(tambahKe(lama, '2026-12-29', { tugas: -1 })['2026-12-29']).toEqual({
      fokusMs: 5,
      sesi: 1,
      tugas: 0,
    });
    tambahKe(lama, '2026-12-29', { tugas: 1 });
    expect(lama['2026-12-29'].tugas).toBe(0);
  });
});

describe('streak', () => {
  const data: DataStatistik = {
    '2026-12-20': aktif,
    '2026-12-21': aktif,
    '2026-12-22': aktif,
    '2026-12-27': aktif,
    '2026-12-28': { fokusMs: 0, sesi: 0, tugas: 2 },
  };

  it('hari ini yang belum aktif tidak memutus streak', () => {
    expect(streakSekarang(data, '2026-12-29')).toBe(2);
    expect(streakSekarang({ ...data, '2026-12-29': aktif }, '2026-12-29')).toBe(3);
  });

  it('putus setelah satu hari penuh terlewat', () => {
    expect(streakSekarang(data, '2026-12-30')).toBe(0);
  });

  it('fokus tanpa sesi tuntas belum dihitung aktif', () => {
    const d = { '2026-12-29': { fokusMs: 5 * MENIT, sesi: 0, tugas: 0 } };
    expect(streakSekarang(d, '2026-12-29')).toBe(0);
  });

  it('terpanjang, termasuk melewati pergantian tahun', () => {
    expect(streakTerpanjang(data)).toBe(3);
    expect(streakTerpanjang({ '2026-12-31': aktif, '2027-01-01': aktif })).toBe(2);
    expect(streakTerpanjang({})).toBe(0);
  });
});

it('rentangHari berakhir hari ini dan mengisi hari kosong', () => {
  const r = rentangHari({ '2026-12-28': aktif }, '2026-12-29', 7);
  expect(r.map((h) => h.tanggal)).toEqual([
    '2026-12-23',
    '2026-12-24',
    '2026-12-25',
    '2026-12-26',
    '2026-12-27',
    '2026-12-28',
    '2026-12-29',
  ]);
  expect(r[5].sesi).toBe(1);
  expect(r[6].sesi).toBe(0);
});

it('formatDurasi', () => {
  expect(formatDurasi(59_999)).toBe('0 mnt');
  expect(formatDurasi(25 * MENIT)).toBe('25 mnt');
  expect(formatDurasi(60 * MENIT)).toBe('1 jam');
  expect(formatDurasi(80 * MENIT)).toBe('1 jam 20 mnt');
});

it('bersihkanData membuang entri rusak', () => {
  expect(bersihkanData(null)).toEqual({});
  expect(bersihkanData([1])).toEqual({});
  expect(
    bersihkanData({
      '2026-12-29': { fokusMs: 'x', sesi: 2 },
      '2026-13-40': aktif,
      lain: aktif,
      '2026-12-28': null,
    }),
  ).toEqual({ '2026-12-29': { fokusMs: 0, sesi: 2, tugas: 0 } });
});
