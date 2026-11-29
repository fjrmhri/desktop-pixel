import { describe, expect, it } from 'vitest';
import {
  formatTanggalPanjang,
  formatTanggalSingkat,
  gridBulan,
  sapaan,
  selisihHari,
  tambahHari,
  tanggalLokal,
} from './tanggal';

describe('tanggalLokal', () => {
  it('memakai getter lokal dan menambah nol di depan', () => {
    expect(tanggalLokal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(tanggalLokal(new Date(2026, 10, 29, 0, 1))).toBe('2026-11-29');
  });
});

describe('selisih dan tambah hari', () => {
  it('menghitung selisih lintas bulan dan tahun', () => {
    expect(selisihHari('2026-11-27', '2026-12-24')).toBe(27);
    expect(selisihHari('2026-12-26', '2027-01-01')).toBe(6);
    expect(selisihHari('2026-03-01', '2026-02-28')).toBe(-1);
    expect(selisihHari('2026-05-05', '2026-05-05')).toBe(0);
  });
  it('tambahHari', () => {
    expect(tambahHari('2026-02-28', 1)).toBe('2026-03-01');
    expect(tambahHari('2026-01-01', -1)).toBe('2025-12-31');
  });
});

describe('format', () => {
  it('tanggal panjang dalam bahasa Indonesia', () => {
    expect(formatTanggalPanjang(new Date(2026, 10, 29))).toBe('Minggu, 29 November 2026');
    expect(formatTanggalPanjang(new Date(2027, 0, 1))).toBe('Jumat, 1 Januari 2027');
  });
  it('tanggal singkat', () => {
    expect(formatTanggalSingkat('2026-08-17')).toBe('17 Agu 2026');
  });
  it.each([
    [3, 59, 'Selamat malam'],
    [4, 0, 'Selamat pagi'],
    [10, 59, 'Selamat pagi'],
    [11, 0, 'Selamat siang'],
    [14, 59, 'Selamat siang'],
    [15, 0, 'Selamat sore'],
    [17, 59, 'Selamat sore'],
    [18, 0, 'Selamat malam'],
  ])('sapaan %i:%i', (j, m, harapan) => {
    expect(sapaan(new Date(2026, 10, 29, j, m), '')).toBe(`${harapan}!`);
    expect(sapaan(new Date(2026, 10, 29, j, m), ' Fajar ')).toBe(`${harapan}, Fajar!`);
  });
});

describe('gridBulan', () => {
  it('selalu 42 sel, Senin pertama, berurutan', () => {
    for (const [t, b] of [
      [2026, 1],
      [2026, 10],
      [2027, 11],
    ]) {
      const g = gridBulan(t, b);
      expect(g).toHaveLength(42);
      expect(new Date(g[0].tanggal + 'T00:00:00').getDay()).toBe(1);
      for (let i = 1; i < 42; i++) expect(selisihHari(g[i - 1].tanggal, g[i].tanggal)).toBe(1);
    }
  });
  it('Feb 2026 dimulai Senin 26 Jan; Nov 2026 dimulai Senin 26 Okt; Des 2027 dimulai Senin 29 Nov', () => {
    expect(gridBulan(2026, 1)[0]).toMatchObject({ tanggal: '2026-01-26', bulanIni: false });
    expect(gridBulan(2026, 10)[0].tanggal).toBe('2026-10-26');
    expect(gridBulan(2027, 11)[0].tanggal).toBe('2027-11-29');
  });
  it('menandai hari bulan ini dengan benar', () => {
    const g = gridBulan(2026, 1);
    expect(g.filter((s) => s.bulanIni)).toHaveLength(28);
    expect(g.find((s) => s.tanggal === '2026-02-01')?.bulanIni).toBe(true);
  });
});
