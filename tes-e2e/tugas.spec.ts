import { expect, test, tungguSiap } from './bantuan';

test('tugas: tambah, bertahan setelah reload, centang, dan filter selesai', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  const kolom = page.getByPlaceholder('Tulis tugas, lalu Enter');
  await kolom.fill('Tes tugas');
  await kolom.press('Enter');
  await expect(page.getByText('Tes tugas')).toBeVisible();

  await page.reload();
  await tungguSiap(page);
  await expect(page.getByText('Tes tugas')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Selesai: Tes tugas' }).click();
  await page.getByRole('tab', { name: 'Selesai' }).click();
  await expect(page.getByText('Tes tugas')).toBeVisible();
  await page.getByRole('tab', { name: 'Aktif' }).click();
  await expect(page.getByText('Tes tugas')).toHaveCount(0);
  await expect(page.getByText('1/1 beres')).toBeVisible();
});
