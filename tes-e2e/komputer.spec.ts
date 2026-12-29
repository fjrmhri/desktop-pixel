import { bukaPanel, expect, test } from './bantuan';

const DATA = {
  NameCpu: 'Prosesor Uji',
  NameGpu: 'GPU Uji',
  NameNetCard: 'Kartu Uji',
  CurrentCpu: 23.6,
  CurrentGpu3D: 91,
  CurrentRamAvail: 6144,
  CurrentNetDown: 2_097_152,
  CurrentNetUp: 51_200,
  TotalRam: 16384,
};

test('tanpa Lively panel menyatakan data belum tersedia', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'Komputer');
  const panel = page.locator('[data-widget="komputer"]');
  await expect(panel).toContainText('Data komputer belum tersedia');
  await expect(panel.getByRole('meter')).toHaveCount(0);
});

test('data dari Lively tampil dan hilang lagi saat kiriman berhenti', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'Komputer');
  const panel = page.locator('[data-widget="komputer"]');
  await expect(panel).toBeVisible();
  await page.evaluate((d) => window.livelySystemInformation?.(JSON.stringify(d)), DATA);
  await expect(panel.getByRole('meter', { name: 'CPU' })).toHaveAttribute('aria-valuenow', '24');
  await expect(panel.getByRole('meter', { name: 'GPU' })).toHaveAttribute('aria-valuenow', '91');
  await expect(panel).toContainText('10,0 dari 16,0 GB');
  await expect(panel).toContainText('Unduh 2,0 MB/s');
  await expect(panel).toContainText('Unggah 50 KB/s');
  await expect(panel).toContainText('Data komputer belum tersedia', { timeout: 10_000 });
});
