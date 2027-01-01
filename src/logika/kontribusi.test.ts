import { describe, expect, it } from 'vitest';
import { jumlahPada, susunKisi, uraiGraphql, uraiKontribusi, type Kontribusi } from './kontribusi';
import { tambahHari } from './tanggal';

const AWAL = '2025-12-28';
const buat = (hari: number): Kontribusi => ({
  total: hari,
  awal: AWAL,
  jumlah: Array(hari).fill(1),
  tingkat: '1'.repeat(hari),
});

const graphql = (hari: object[]) => ({
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: { totalContributions: 5, weeks: [{ contributionDays: hari }] },
      },
    },
  },
});

describe('kontribusi GitHub', () => {
  it('mengurai jawaban GraphQL menjadi bentuk ringkas', () => {
    const hari = ['NONE', 'FIRST_QUARTILE', 'FOURTH_QUARTILE'].map((contributionLevel, i) => ({
      date: tambahHari(AWAL, i),
      contributionCount: i * 2,
      contributionLevel,
    }));
    const k = uraiGraphql(graphql(hari));
    expect(k).toEqual({ total: 5, awal: AWAL, jumlah: [0, 2, 4], tingkat: '014' });
    expect(uraiKontribusi(JSON.parse(JSON.stringify(k)))).toEqual(k);
  });

  it.each([
    null,
    {},
    { errors: [{ message: 'Bad credentials' }] },
    { data: { user: null } },
    graphql([]),
    graphql([{ date: AWAL, contributionCount: 1, contributionLevel: 'BARU' }]),
  ])('menolak jawaban asing %#', (isi) => {
    expect(uraiGraphql(isi)).toBeNull();
  });

  it.each([{ tingkat: '11' }, { total: -1 }, { awal: 'kemarin' }, { jumlah: [1, 'x', 1] }])(
    'menolak simpanan yang rusak %#',
    (ubah) => {
      expect(uraiKontribusi({ ...buat(3), ...ubah })).toBeNull();
    },
  );

  it('jumlah di luar rentang dianggap nol', () => {
    expect(jumlahPada(buat(3), '2025-12-30')).toBe(1);
    expect(jumlahPada(buat(3), '2026-01-01')).toBe(0);
    expect(jumlahPada(buat(3), '2025-12-01')).toBe(0);
  });

  it('setahun penuh: 53 pekan, semua hari tergambar, nama bulan tidak berdempetan', () => {
    const { pekan, titik, bulan } = susunKisi(buat(370), 53);
    expect(pekan).toBe(53);
    expect(titik[1]).toHaveLength(370);
    expect(titik[1].at(-1)).toEqual([52, 5]);
    expect(bulan.map((b) => b.nama)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]);
    bulan.slice(1).forEach((b, i) => expect(b.kolom - bulan[i].kolom).toBeGreaterThanOrEqual(3));
  });

  it('layar sempit menampilkan pekan terbaru saja', () => {
    const { pekan, titik } = susunKisi(buat(370), 40);
    expect(pekan).toBe(40);
    expect(titik[1]).toHaveLength(370 - 13 * 7);
    expect(titik[1][0]).toEqual([0, 0]);
  });
});
