import type { Page } from '@playwright/test';
import { ALAMAT_PEMBACA } from '../src/logika/pemakaianAi';
import {
  bukaPanel,
  bukaPengaturan,
  expect,
  tanggalWib,
  test,
  tombolDok,
  tungguSiap,
} from './bantuan';

test.use({ viewport: { width: 1280, height: 800 } });

const tetap = (page: Page, id: string) => page.locator(`[data-tetap="${id}"]`);

test('tampil otomatis, bisa disembunyikan di Pengaturan, dan pilihannya tersimpan', async ({
  page,
}) => {
  await page.goto('/');
  await tungguSiap(page);
  await expect(tetap(page, 'kontribusi')).toContainText('dalam setahun terakhir');
  await expect(tetap(page, 'kontribusi')).toContainText('12 hari ini');
  await expect(tetap(page, 'token')).toContainText('Belum terhubung');
  await expect(tetap(page, 'hariIni')).toContainText('Tidak ada agenda');
  await expect(tetap(page, 'komputer')).toHaveCount(0);

  const dialog = await bukaPengaturan(page, 'Tampilan');
  await dialog.getByLabel('Kontribusi GitHub').uncheck();
  await dialog.getByLabel('Jam dan cuaca').uncheck();
  await dialog.getByLabel('Komputer (CPU, GPU, RAM)').check();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(tetap(page, 'komputer')).toContainText('Data belum tersedia');
  await expect(tetap(page, 'kontribusi')).toHaveCount(0);
  await expect(page.locator('[data-widget="jam"]')).toHaveCount(0);
});

test('menunjuk satu hari menampilkan jumlahnya', async ({ page }) => {
  await page.goto('/');
  const kisi = tetap(page, 'kontribusi').locator('svg').last();
  await expect(kisi.locator('[data-tingkat="4"]')).toHaveCount(1);
  const k = (await kisi.boundingBox())!;
  await page.mouse.move(k.x + 5, k.y + 5);
  await expect(tetap(page, 'kontribusi')).toContainText(/Minggu, \d+ \S+: tidak ada kontribusi/);
  await page.mouse.move(k.x + 5, k.y - 60);
  await expect(tetap(page, 'kontribusi')).not.toContainText('tidak ada kontribusi');
});

test('klik membuka panel, dan widget yang tertutup panel memudar', async ({ page }) => {
  await page.goto('/');
  await tetap(page, 'hariIni').getByRole('button', { name: 'Tugas' }).click();
  await expect(page.locator('[data-widget="tugas"]')).toBeVisible();
  await tombolDok(page, 'Harian').click();
  await tetap(page, 'kontribusi').getByRole('button').click();
  await expect(page.locator('[data-widget="github"]')).toBeVisible();
  await tombolDok(page, 'Pantau').click();

  await expect(tetap(page, 'hariIni')).toBeVisible();
  await bukaPanel(page, 'pomodoro');
  await expect(tetap(page, 'hariIni')).toBeHidden();
  await expect(tetap(page, 'kontribusi')).toBeVisible();
  await tombolDok(page, 'Fokus').click();
  await expect(tetap(page, 'hariIni')).toBeVisible();
});

test('token terisi tanpa membuka panel, dan tetap tampil saat program mati', async ({ page }) => {
  const harian = (masuk: number) => [
    {
      tanggal: tanggalWib(),
      model: 'm',
      masuk,
      keluar: 0,
      cacheTulis: 0,
      cacheBaca: 0,
    },
  ];
  await page.addInitScript(() =>
    localStorage.setItem(
      'dp:pemakaian-ai',
      JSON.stringify({ state: { terhubung: true, rentang: '7' }, version: 1 }),
    ),
  );
  await page.clock.install();
  let hidup = true;
  await page.route(ALAMAT_PEMBACA, (route) =>
    hidup
      ? route.fulfill({
          json: {
            versi: 1,
            dibuat: new Date().toISOString(),
            sumber: [
              { id: 'claude', ditemukan: true, takTerbaca: 0, harian: harian(800_000) },
              { id: 'antigravity', ditemukan: true, takTerbaca: 0, harian: harian(400_000) },
            ],
          },
        })
      : route.abort(),
  );
  await page.goto('/');
  const token = tetap(page, 'token');
  await expect(token).toContainText('1,2');
  await expect(token).toContainText('Claude 800 rb');
  await expect(token).toContainText('Antigravity 400 rb');
  hidup = false;
  await page.clock.fastForward(5 * 60_000 + 1000);
  await expect(token).toContainText(/Token hari ini, data /);
  await expect(token).toContainText('Claude 800 rb');
});

test('kontribusi yang gagal diambil memakai data terakhir', async ({ page }) => {
  await page.goto('/');
  await expect(tetap(page, 'kontribusi')).toContainText('12 hari ini');
  await page.evaluate(() => {
    const isi = JSON.parse(localStorage.getItem('dp:kontribusi')!);
    isi.state.diambilPada -= 3600_000;
    localStorage.setItem('dp:kontribusi', JSON.stringify(isi));
  });
  await page.route('**/api/kontribusi', (route) => route.fulfill({ status: 503, json: {} }));
  await page.reload();
  await expect(tetap(page, 'kontribusi')).toContainText('dalam setahun terakhir');
  await expect(tetap(page, 'kontribusi')).toContainText('Terputus, data');
});

test('tab Pantau berukuran sama dan tidak menutupi widget kontribusi', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('dp:tata-letak')) return;
    // Tata letak v3: tab Komputer terbuka tepat di atas widget kontribusi.
    const s = { xRel: 0.1, yRel: 0.3, lebar: 340, terlihat: false, diciutkan: false, z: 11 };
    const widget = {
      komputer: { ...s, tinggi: 300, terlihat: true },
      token: { ...s, tinggi: 490 },
      github: { ...s, tinggi: 400 },
    };
    localStorage.setItem(
      'dp:tata-letak',
      JSON.stringify({ state: { widget, zTertinggi: 11 }, version: 3 }),
    );
  });
  await page.goto('/');
  await tungguSiap(page);
  const kotak: unknown[] = [];
  for (const id of ['komputer', 'token', 'github'] as const) {
    await bukaPanel(page, id);
    kotak.push(await page.locator(`[data-widget="${id}"]`).boundingBox());
    await expect(tetap(page, 'kontribusi')).toHaveAttribute('data-tertutup', 'false');
  }
  expect(kotak[1]).toEqual(kotak[0]);
  expect(kotak[2]).toEqual(kotak[0]);
});
