import { describe, expect, it } from 'vitest';
import {
  formatTanggalPanjang,
  formatTanggalSingkat,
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
