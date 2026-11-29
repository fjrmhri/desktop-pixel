import { describe, expect, it } from 'vitest';
import { DATA_LIBUR } from '@/data/liburNasional';
import { cariLibur, footerLibur } from './libur';
import { uraiTanggal } from './tanggal';

describe('data libur nasional', () => {
  it('jumlah per tahun', () => {
    const hitung = (t: number, j: string) => DATA_LIBUR[t].filter((h) => h.jenis === j).length;
    expect(hitung(2026, 'libur')).toBe(17);
    expect(hitung(2026, 'cuti')).toBe(8);
    expect(hitung(2027, 'libur')).toBe(18);
    expect(hitung(2027, 'cuti')).toBe(8);
  });

  it('semua tanggal valid, unik, dan sesuai tahunnya', () => {
    for (const [tahun, daftar] of Object.entries(DATA_LIBUR)) {
      const lihat = new Set<string>();
      for (const h of daftar) {
        expect(h.tanggal).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(h.tanggal.startsWith(tahun)).toBe(true);
        const d = uraiTanggal(h.tanggal);
        expect(
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        ).toBe(h.tanggal);
        expect(lihat.has(h.tanggal)).toBe(false);
        lihat.add(h.tanggal);
      }
    }
  });

  it.each([
    ['2026-01-01', 4],
    ['2026-03-21', 6],
    ['2026-12-24', 4],
    ['2027-01-01', 5],
    ['2027-03-08', 1],
    ['2027-12-26', 0],
  ])('hari dalam minggu %s = %i', (tanggal, hari) => {
    expect(cariLibur(tanggal)).toBeDefined();
    expect(uraiTanggal(tanggal).getDay()).toBe(hari);
  });
});

describe('footerLibur', () => {
  it.each([
    ['2026-11-27', 'Berikutnya: Cuti bersama Kelahiran Yesus Kristus · 24 Des · 27 hari lagi'],
    ['2026-12-24', 'Hari ini: Cuti bersama Kelahiran Yesus Kristus'],
    ['2026-12-25', 'Hari ini: Kelahiran Yesus Kristus'],
    ['2026-12-26', 'Berikutnya: Tahun Baru 2027 Masehi · 1 Jan · 6 hari lagi'],
    ['2027-12-27', 'Data libur 2028 belum tersedia'],
    ['2028-03-01', 'Data libur 2028 belum tersedia'],
    ['2026-12-31', 'Berikutnya: Tahun Baru 2027 Masehi · 1 Jan · besok'],
  ])('%s', (hariIni, harapan) => {
    expect(footerLibur(hariIni)).toBe(harapan);
  });
});
