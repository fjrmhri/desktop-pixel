import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const jawaban = {
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: 3,
          weeks: [
            {
              contributionDays: [
                { date: '2026-12-27', contributionCount: 3, contributionLevel: 'FOURTH_QUARTILE' },
              ],
            },
          ],
        },
      },
    },
  },
};
const ambil = vi.fn<typeof fetch>();

async function minta() {
  const { GET } = await import('./route');
  return GET();
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('fetch', ambil.mockReset());
  vi.stubEnv('TOKEN_GITHUB', 'rahasia-uji');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('tanpa token menjawab 503 dan tidak menghubungi GitHub', async () => {
  vi.stubEnv('TOKEN_GITHUB', '');
  const r = await minta();
  expect(r.status).toBe(503);
  expect(ambil).not.toHaveBeenCalled();
});

it('memakai token di header dan menyimpan hasilnya 15 menit', async () => {
  ambil.mockImplementation(async () => Response.json(jawaban));
  const [a, b] = await Promise.all([minta(), minta()]);
  expect(await a.json()).toEqual({ total: 3, awal: '2026-12-27', jumlah: [3], tingkat: '4' });
  expect(b.status).toBe(200);
  expect(ambil).toHaveBeenCalledTimes(1);
  expect(ambil.mock.calls[0][1]?.headers).toMatchObject({ Authorization: 'Bearer rahasia-uji' });

  vi.advanceTimersByTime(15 * 60_000);
  await minta();
  expect(ambil).toHaveBeenCalledTimes(2);
});

it('kegagalan GitHub dicoba lagi setelah semenit dan tidak membocorkan token', async () => {
  ambil.mockImplementation(async () =>
    Response.json({ message: 'Bad credentials' }, { status: 401 }),
  );
  const r = await minta();
  expect(r.status).toBe(503);
  expect(r.headers.get('Cache-Control')).toBe('no-store');
  expect(await r.text()).not.toContain('rahasia-uji');
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('rahasia-uji');
  await minta();
  expect(ambil).toHaveBeenCalledTimes(1);

  vi.advanceTimersByTime(60_000);
  ambil.mockImplementation(async () => Response.json(jawaban));
  expect((await minta()).status).toBe(200);
});
