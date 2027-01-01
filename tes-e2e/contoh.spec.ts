import { bukaPanel, expect, test, tungguSiap } from './bantuan';

test.use({ dataContoh: true });

test('data contoh muncul sekali pada pembukaan pertama', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'tugas');
  const tugas = page.locator('[data-widget="tugas"]');
  await expect(tugas.getByText('Rapikan meja kerja')).toBeVisible();
  await expect(tugas.getByText('1/3 beres')).toBeVisible();
  await bukaPanel(page, 'kalender');
  const kal = page.locator('[data-widget="kalender"]');
  await expect(kal.getByText('Rapat tim')).toBeVisible();
  await expect(kal.getByText('Kerjakan proyek')).toBeVisible();
  await expect(kal.getByText('Kelas daring')).toBeVisible();
  await expect(page.getByLabel('Isi catatan')).toHaveCount(2);

  await bukaPanel(page, 'tugas');
  await tugas.getByRole('button', { name: 'Hapus: Olahraga 15 menit' }).click();
  await page.reload();
  await tungguSiap(page);
  await expect(page.locator('[data-widget="tugas"]').getByText('1/2 beres')).toBeVisible();
  await expect(page.locator('[data-widget="tugas"]').getByText('Olahraga 15 menit')).toHaveCount(0);
});

test('data korup direset dengan toast', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('dp:tugas', '{rusak');
    localStorage.setItem(
      'dp:meta',
      JSON.stringify({ state: { sudahDiisiContoh: true }, version: 1 }),
    );
  });
  await page.goto('/');
  await tungguSiap(page);
  await expect(page.getByText('Data tugas rusak dan diatur ulang.')).toBeVisible();
});
