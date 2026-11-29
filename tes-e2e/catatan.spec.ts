import { expect, test, tungguSiap } from './bantuan';

test('catatan: tambah, ketik, reload tersimpan, hapus lalu urungkan', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Catatan baru' }).click();
  const area = page.getByLabel('Isi catatan');
  await expect(area).toBeVisible();
  await area.fill('Isi catatan uji');
  await page.waitForTimeout(700);

  await page.reload();
  await tungguSiap(page);
  await expect(page.getByLabel('Isi catatan')).toHaveValue('Isi catatan uji');

  await page.getByRole('button', { name: 'Hapus catatan' }).click();
  await expect(page.getByLabel('Isi catatan')).toHaveCount(0);
  await expect(page.getByText('Catatan dihapus')).toBeVisible();
  await page.getByRole('button', { name: 'Urungkan' }).click();
  await expect(page.getByLabel('Isi catatan')).toHaveValue('Isi catatan uji');
});
