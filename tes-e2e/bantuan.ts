import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test as dasar, expect, type Page } from '@playwright/test';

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

export const test = dasar.extend<{ dataContoh: boolean }>({
  dataContoh: [false, { option: true }],
  page: async ({ page, dataContoh }, gunakan) => {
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

/** Membuka panel dari dok bila belum tampil. */
export async function bukaPanel(page: Page, nama: string) {
  const tombol = page
    .getByRole('navigation', { name: 'Dok' })
    .getByRole('button', { name: nama, exact: true });
  if ((await tombol.getAttribute('aria-pressed')) !== 'true') await tombol.click();
}

export async function bukaPengaturan(page: Page, halaman?: string) {
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  const dialog = page.getByRole('dialog', { name: 'Pengaturan' });
  if (halaman) await dialog.getByRole('tab', { name: halaman }).click();
  return dialog;
}
