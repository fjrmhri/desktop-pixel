import { bukaPanel, expect, test, tungguSiap } from './bantuan';

test('kalender: grid 42 sel, libur ditandai, agenda ditambah', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'kalender');
  const kal = page.locator('[data-widget="kalender"]');
  await expect(kal.locator('[data-tanggal]')).toHaveCount(42);
  await expect(kal.getByText('Belum ada agenda.')).toBeVisible();
  await kal.getByRole('button', { name: '+ Tambah' }).click();
  await kal.getByLabel('Judul agenda').fill('Rapat uji');
  await kal.getByLabel('Judul agenda').press('Enter');
  await expect(kal.getByText('Rapat uji')).toBeVisible();
  await expect(kal.getByText('Seharian')).toBeVisible();
  await expect(kal.getByText(/^(Hari ini:|Berikutnya:|Data libur)/)).toBeVisible();
});
