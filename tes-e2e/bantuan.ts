import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test as dasar, expect, type Page } from '@playwright/test';
import { grupDari } from '../src/logika/grup';
import type { Kontribusi } from '../src/logika/kontribusi';
import { tambahHari, uraiTanggal } from '../src/logika/tanggal';
import type { IdWidget, JenisLatar } from '../src/tipe';

const geocoding = JSON.parse(
  readFileSync(path.join(__dirname, 'fixture', 'geocoding-pekanbaru.json'), 'utf8'),
);

function waktuWib(jam: number, menit: number): number {
  const w = new Date(Date.now() + 7 * 3600_000);
  return Math.floor(
    Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), jam - 7, menit) / 1000,
  );
}

export function buatRespons(kode = 63, suhu = 27) {
  return {
    latitude: 0.5,
    longitude: 101.5,
    utc_offset_seconds: 25200,
    timezone: 'Asia/Bangkok',
    current: {
      time: Math.floor(Date.now() / 1000),
      interval: 900,
      temperature_2m: suhu,
      weather_code: kode,
      is_day: 1,
      precipitation: 1.2,
      cloud_cover: 90,
      wind_speed_10m: 8,
    },
    daily: { time: [waktuWib(0, 0)], sunrise: [waktuWib(6, 15)], sunset: [waktuWib(18, 22)] },
  };
}

const commitGithub = (sha: string, pesan: string, jamLalu: number) => ({
  sha,
  html_url: `https://github.com/fjrmhri/desktop-pixel/commit/${sha}`,
  author: { login: 'fjrmhri' },
  commit: {
    message: pesan,
    committer: { date: new Date(Date.now() - jamLalu * 3600_000).toISOString() },
  },
});

const issueGithub = (number: number, title: string, pr: boolean) => ({
  number,
  title,
  html_url: `https://github.com/fjrmhri/desktop-pixel/issues/${number}`,
  created_at: new Date(Date.now() - number * 3600_000).toISOString(),
  draft: pr,
  ...(pr ? { pull_request: {} } : {}),
});

export function responsGithub(url: string): unknown {
  if (url.includes('/users/'))
    return ['desktop-pixel', 'repo-lain'].map((name) => ({ name, default_branch: 'main' }));
  if (url.includes('/check-runs'))
    return { check_runs: [{ name: 'periksa', status: 'completed', conclusion: 'success' }] };
  if (url.includes('/status')) return { statuses: [{ context: 'Vercel', state: 'success' }] };
  if (url.includes('/issues'))
    return [
      issueGithub(6, 'Beri jarak dok dari taskbar Windows', true),
      issueGithub(3, 'Ganti lagu dengan lagu CC0', true),
      issueGithub(8, 'Uji di Lively', false),
    ];
  if (url.includes('/repo-lain/')) return [commitGithub('fedcba987', 'commit repo lain', 5)];
  return [
    commitGithub('9af0ff412', 'feat(tampilan): rombak UI/UX dan suasana cozy\n\nrincian', 2),
    commitGithub('f982e9f34', 'feat(latar): empat latar pixel art baru', 30),
    commitGithub('322170456', 'feat(suara): suara hujan, guntur, dan kota', 80),
  ];
}

/** Tanggal di browser uji (WIB), yang bisa berbeda dari tanggal di mesin uji. */
export const tanggalWib = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

/** Setahun yang berakhir hari ini dengan pola tetap; hari ini 12 kontribusi. */
function responsKontribusi(): Kontribusi {
  const hariIni = tanggalWib();
  const hari = 52 * 7 + uraiTanggal(hariIni).getDay() + 1;
  const tingkat = Array.from({ length: hari }, (_, i) =>
    i === hari - 1 ? 2 : i % 11 === 3 ? 1 : i % 17 === 5 ? 3 : i % 29 === 6 ? 4 : 0,
  );
  const jumlah = tingkat.map((t) => t * 6);
  return {
    total: jumlah.reduce((a, b) => a + b, 0),
    awal: tambahHari(hariIni, 1 - hari),
    jumlah,
    tingkat: tingkat.join(''),
  };
}

export const test = dasar.extend<{ dataContoh: boolean; jenisLatar: JenisLatar }>({
  jenisLatar: ['gambar', { option: true }],
  dataContoh: [false, { option: true }],
  page: async ({ page, dataContoh, jenisLatar }, gunakan) => {
    if (jenisLatar === 'pixel') {
      await page.addInitScript(() => {
        const mentah = localStorage.getItem('dp:pengaturan');
        const simpanan = mentah ? JSON.parse(mentah) : { state: {}, version: 1 };
        simpanan.state.jenisLatar ??= 'pixel';
        localStorage.setItem('dp:pengaturan', JSON.stringify(simpanan));
      });
    }
    if (!dataContoh) {
      await page.addInitScript(() => {
        if (!localStorage.getItem('dp:meta')) {
          localStorage.setItem(
            'dp:meta',
            JSON.stringify({ state: { sudahDiisiContoh: true }, version: 1 }),
          );
        }
      });
    }
    await page.route('**/api.open-meteo.com/**', (route) => route.fulfill({ json: buatRespons() }));
    await page.route('**/geocoding-api.open-meteo.com/**', (route) =>
      route.fulfill({ json: geocoding }),
    );
    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({ json: responsGithub(route.request().url()) }),
    );
    await page.route('**/api/kontribusi', (route) => route.fulfill({ json: responsKontribusi() }));
    await page.addInitScript(() => {
      navigator.geolocation.getCurrentPosition = (_ok, galat) => {
        galat?.({ code: 1, message: 'ditolak' } as GeolocationPositionError);
      };
    });
    await gunakan(page);
  },
});

export { expect };

export async function tungguSiap(page: Page) {
  await page.waitForSelector('[data-siap="1"]', { state: 'attached', timeout: 30_000 });
}

export async function klikStage(page: Page, x: number, y: number) {
  const kanvas = page.locator('[data-siap] canvas');
  const kotak = (await kanvas.boundingBox())!;
  const skala = Number(await page.locator('[data-siap]').getAttribute('data-skala'));
  await page.mouse.click(kotak.x + x * skala, kotak.y + y * skala);
}

export function tombolDok(page: Page, nama: string) {
  return page
    .getByRole('navigation', { name: 'Dok' })
    .getByRole('button', { name: nama, exact: true });
}

/** Membuka grup dari dok bila belum tampil, lalu memilih tab panelnya. */
export async function bukaPanel(page: Page, id: IdWidget) {
  const grup = grupDari(id);
  // Panel Latar tidak punya tombol sendiri di dok.
  if (!grup) return pilihLainnya(page, 'Ganti latar');
  const tombol = tombolDok(page, grup.label);
  if ((await tombol.getAttribute('aria-pressed')) !== 'true') await tombol.click();
  if (grup.tab.length > 1) await page.locator(`[data-tab-grup="${id}"]`).click();
}

/** Memilih satu butir dari daftar pilihan dengan klik biasa. */
export async function pilihDari(page: Page, label: string, butir: string) {
  await page.getByRole('combobox', { name: label }).click();
  await page
    .getByRole('listbox', { name: label })
    .getByRole('option', { name: butir, exact: true })
    .click();
}

/** Menekan salah satu butir di menu Lainnya. */
export async function pilihLainnya(page: Page, nama: string) {
  await tombolDok(page, 'Lainnya').click();
  await page
    .getByRole('group', { name: 'Menu lainnya' })
    .getByRole('button', { name: nama, exact: true })
    .click();
}

export async function bukaPengaturan(page: Page, halaman?: string) {
  await pilihLainnya(page, 'Pengaturan');
  const dialog = page.getByRole('dialog', { name: 'Pengaturan' });
  if (halaman) await dialog.getByRole('tab', { name: halaman }).click();
  return dialog;
}
