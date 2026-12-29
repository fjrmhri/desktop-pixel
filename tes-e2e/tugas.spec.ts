import { bukaPanel, expect, test, tungguSiap } from './bantuan';

test('tugas: tambah, bertahan setelah reload, centang, dan filter selesai', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'Tugas');
  const w = page.locator('[data-widget="tugas"]');
  const kolom = page.getByPlaceholder('Tulis tugas, lalu Enter');
  await kolom.fill('Tes tugas');
  await kolom.press('Enter');
  await expect(w.getByText('Tes tugas')).toBeVisible();

  await page.reload();
  await tungguSiap(page);
  await expect(w.getByText('Tes tugas')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Selesai: Tes tugas' }).click();
  await page.getByRole('tab', { name: 'Selesai' }).click();
  await expect(w.getByText('Tes tugas')).toBeVisible();
  await page.getByRole('tab', { name: 'Aktif' }).click();
  await expect(w.getByText('Tes tugas')).toHaveCount(0);
  await expect(w.getByText('1/1 beres')).toBeVisible();
});
