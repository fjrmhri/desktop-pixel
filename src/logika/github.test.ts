import { describe, expect, it } from 'vitest';
import {
  akunSah,
  formatLalu,
  hitungTunda,
  ringkasCi,
  uraiCommit,
  uraiIssue,
  uraiRepo,
} from './github';

const cek = (status: string, conclusion: string | null, name = 'uji') => ({
  name,
  status,
  conclusion,
});
const ci = (runs: unknown[], statuses: unknown[] = []) =>
  ringkasCi({ check_runs: runs }, { statuses });

describe('uraian respons', () => {
  it('memisahkan PR dari issue lewat kunci pull_request', () => {
    const dasar = { created_at: '2026-12-29T00:00:00Z', html_url: 'https://github.com/a/b/1' };
    const { pr, issue } = uraiIssue([
      { ...dasar, number: 6, title: 'dok', draft: true, pull_request: {} },
      { ...dasar, number: 7, title: 'bug' },
    ]);
    expect(pr).toMatchObject([{ nomor: 6, draf: true }]);
    expect(issue).toMatchObject([{ nomor: 7, draf: false }]);
  });

  it('mengambil baris pertama pesan commit dan nama saat akun tidak tertaut', () => {
    const [c] = uraiCommit([
      {
        sha: 'abc',
        html_url: 'https://github.com/a/b/commit/abc',
        author: null,
        commit: {
          message: 'judul\n\nisi',
          author: { name: 'Budi', date: '2026-12-28T00:00:00Z' },
          committer: { date: '2026-12-29T00:00:00Z' },
        },
      },
    ]);
    expect(c).toMatchObject({ judul: 'judul', penulis: 'Budi' });
    expect(c.waktu).toBe(Date.parse('2026-12-29T00:00:00Z'));
  });

  it('menolak tautan di luar GitHub dan respons yang bukan larik', () => {
    expect(uraiCommit([{ html_url: 'javascript:alert(1)' }])[0].url).toBe('https://github.com/');
    expect(() => uraiRepo({ message: 'x' })).toThrow();
  });
});

describe('ringkasCi', () => {
  it('kosong bila tidak ada check run dan status', () => {
    expect(ci([]).status).toBe('kosong');
  });

  it('menggabungkan check run dan commit status', () => {
    expect(ci([cek('completed', 'success')], [{ context: 'Vercel', state: 'success' }])).toEqual({
      status: 'lulus',
      jumlah: 2,
      sorotan: [],
    });
    expect(ci([], [{ context: 'Vercel', state: 'pending' }]).status).toBe('berjalan');
  });

  it('gagal mengalahkan berjalan, dan skipped dihitung lulus', () => {
    const hasil = ci([
      cek('in_progress', null),
      cek('completed', 'timed_out', 'e2e'),
      cek('completed', 'skipped'),
    ]);
    expect(hasil).toMatchObject({ status: 'gagal', sorotan: ['e2e'] });
    expect(ci([cek('completed', 'skipped')]).status).toBe('lulus');
  });
});

describe('hitungTunda', () => {
  const header = (isi: Record<string, string>) => new Headers(isi);

  it('hanya berlaku untuk 403 dan 429', () => {
    expect(hitungTunda(200, header({}), 0)).toBeNull();
    expect(hitungTunda(404, header({}), 0)).toBeNull();
  });

  it('mengikuti retry-after, lalu waktu reset, lalu minimal satu menit', () => {
    expect(hitungTunda(429, header({ 'retry-after': '30' }), 1000)).toBe(31_000);
    expect(
      hitungTunda(403, header({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '500' }), 1000),
    ).toBe(500_000);
    expect(hitungTunda(403, header({ 'x-ratelimit-remaining': '9' }), 1000)).toBe(61_000);
  });
});

it('akunSah menerima nama GitHub dan menolak yang lain', () => {
  expect(akunSah('fjrmhri')).toBe(true);
  for (const n of ['', '-a', 'a/b', 'a b', 'a'.repeat(40)]) expect(akunSah(n), n).toBe(false);
});

it('formatLalu', () => {
  const M = 60_000;
  expect(formatLalu(0, 30_000)).toBe('baru saja');
  expect(formatLalu(0, 5 * M)).toBe('5 mnt lalu');
  expect(formatLalu(0, 3 * 60 * M)).toBe('3 jam lalu');
  expect(formatLalu(0, 2 * 1440 * M)).toBe('2 hari lalu');
  expect(formatLalu(0, 400 * 1440 * M)).toBe('1 thn lalu');
});
