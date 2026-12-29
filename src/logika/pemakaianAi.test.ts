import { describe, expect, it } from 'vitest';
import { formatToken, namaModel, ringkasPemakaian, uraiPemakaian } from './pemakaianAi';

const baris = (tanggal: string, model: string, n: number) => ({
  tanggal,
  model,
  masuk: n,
  keluar: n,
  cacheTulis: n,
  cacheBaca: 100 * n,
});

const respons = {
  versi: 1,
  dibuat: '2026-12-29T10:00:00.000Z',
  sumber: [
    {
      id: 'claude',
      ditemukan: true,
      takTerbaca: 0,
      harian: [
        baris('2026-12-29', 'claude-opus-5-6', 10),
        baris('2026-12-22', 'claude-opus-5-6', 5),
      ],
    },
    {
      id: 'antigravity',
      ditemukan: true,
      takTerbaca: 2,
      harian: [baris('2026-12-23', 'Gemini Carbon (Medium)', 1)],
    },
  ],
};

describe('uraiPemakaian', () => {
  it('menolak format asing', () => {
    for (const isi of [null, 'x', {}, { ...respons, versi: 2 }, { ...respons, dibuat: 'x' }]) {
      expect(uraiPemakaian(isi)).toBeNull();
    }
  });

  it('sumber yang hilang ditandai tidak ditemukan, bukan nol yang seolah nyata', () => {
    const p = uraiPemakaian({ ...respons, sumber: [] })!;
    expect(p.sumber.map((s) => s.ditemukan)).toEqual([false, false]);
  });

  it('angka rusak menjadi nol', () => {
    const rusak = { ...baris('2026-12-29', 'm', 1), masuk: 'a', keluar: -5 };
    const p = uraiPemakaian({ ...respons, sumber: [{ id: 'claude', harian: [rusak] }] })!;
    expect(p.sumber[0].harian[0]).toMatchObject({ masuk: 0, keluar: 0, cacheTulis: 1 });
  });
});

describe('ringkasPemakaian', () => {
  const { sumber } = uraiPemakaian(respons)!;

  it('7 hari: memisahkan cache dan membuang hari di luar rentang', () => {
    const r = ringkasPemakaian(sumber, '2026-12-29', 7);
    expect(r.hari).toHaveLength(7);
    expect(r.hari[0].tanggal).toBe('2026-12-23');
    expect(r.total.claude).toEqual({
      baru: 30,
      hariIni: 30,
      masuk: 20,
      keluar: 10,
      cacheBaca: 1000,
    });
    expect(r.total.antigravity).toMatchObject({ baru: 3, hariIni: 0 });
  });

  it('30 hari: model digabung dan diurutkan dari yang terbanyak', () => {
    const r = ringkasPemakaian(sumber, '2026-12-29', 30);
    expect(r.model).toEqual([
      { nama: 'Opus 5.6', sumber: 'claude', baru: 45 },
      { nama: 'Gemini Carbon (Medium)', sumber: 'antigravity', baru: 3 },
    ]);
  });
});

it('namaModel meringkas id Claude', () => {
  expect(namaModel('claude-opus-5-5-20260101')).toBe('Opus 5.5');
  expect(namaModel('claude-sonnet-5')).toBe('Sonnet 5');
  expect(namaModel('gemini-4-neon')).toBe('gemini-4-neon');
});

it('formatToken memakai satuan Indonesia', () => {
  expect([0, 999, 1000, 12_345, 340_000, 999_600, 5_300_000, 2e9].map(formatToken)).toEqual([
    '0',
    '999',
    '1 rb',
    '12,3 rb',
    '340 rb',
    '1 jt',
    '5,3 jt',
    '2 M',
  ]);
});
