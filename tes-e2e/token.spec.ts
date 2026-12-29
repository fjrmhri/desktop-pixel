import { ALAMAT_PEMBACA } from '../src/logika/pemakaianAi';
import { tanggalLokal } from '../src/logika/tanggal';
import { bukaPanel, expect, test, tungguSiap } from './bantuan';

const respons = () => ({
  versi: 1,
  dibuat: new Date().toISOString(),
  sumber: [
    {
      id: 'claude',
      ditemukan: true,
      takTerbaca: 0,
      harian: [
        {
          tanggal: tanggalLokal(new Date()),
          model: 'claude-opus-5-6',
          masuk: 200_000,
          keluar: 40_000,
          cacheTulis: 100_000,
          cacheBaca: 9_000_000,
        },
      ],
    },
    { id: 'antigravity', ditemukan: false, takTerbaca: 0, harian: [] },
  ],
});

test('panel token tidak menyentuh jaringan lokal sebelum Hubungkan ditekan', async ({ page }) => {
  let jumlah = 0;
  await page.route(ALAMAT_PEMBACA, (route) => {
    jumlah++;
    return route.fulfill({ json: respons() });
  });
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'Token');
  const panel = page.locator('[data-widget="token"]');
  await expect(panel.getByRole('button', { name: 'Hubungkan' })).toBeVisible();
  expect(jumlah).toBe(0);

  await panel.getByRole('button', { name: 'Hubungkan' }).click();
  await expect(panel.getByRole('region', { name: 'Claude' })).toContainText('340 rb');
  await expect(panel.getByRole('region', { name: 'Antigravity' })).toContainText(
    'Catatan pemakaian tidak ditemukan',
  );
  await expect(panel.getByRole('list', { name: 'Model terbanyak' })).toContainText('Opus 5.6');

  await page.reload();
  await expect(panel.getByRole('region', { name: 'Claude' })).toContainText('340 rb');
  const tersimpan = await page.evaluate(() => localStorage.getItem('dp:pemakaian-ai'));
  expect(tersimpan).not.toContain('harian');
});

test('pembaca yang mati menampilkan cara menjalankannya, bukan angka', async ({ page }) => {
  await page.route(ALAMAT_PEMBACA, (route) => route.abort());
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'Token');
  const panel = page.locator('[data-widget="token"]');
  await panel.getByRole('button', { name: 'Hubungkan' }).click();
  await expect(panel.getByRole('button', { name: 'Coba lagi' })).toBeVisible();
  await expect(panel).toContainText('Perlu program kecil Pemakaian AI');
});
