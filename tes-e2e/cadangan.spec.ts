import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test, tungguSiap } from './bantuan';

test('cadangan: ekspor, hapus semua data, impor kembali', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);

  const tugas = page.locator('[data-widget="tugas"]');
  const kolom = page.getByPlaceholder('Tulis tugas, lalu Enter');
  await kolom.fill('Tugas cadangan uji');
  await kolom.press('Enter');
  await expect(tugas.getByText('Tugas cadangan uji')).toBeVisible();

  await page.getByRole('button', { name: 'Pengaturan' }).click();
  const dialog = page.getByRole('dialog', { name: 'PENGATURAN' });
  await expect(dialog).toBeVisible();

  const unduhan = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Ekspor cadangan' }).click();
  const berkas = await unduhan;
  expect(berkas.suggestedFilename()).toMatch(/^desktop-pixel-cadangan-\d{4}-\d{2}-\d{2}\.json$/);
  const folder = mkdtempSync(path.join(tmpdir(), 'dp-cadangan-'));
  const jalur = path.join(folder, berkas.suggestedFilename());
  await berkas.saveAs(jalur);

  await dialog.getByRole('button', { name: 'Hapus semua data' }).click();
  const konfirmasi = page.getByRole('dialog', { name: 'HAPUS SEMUA DATA' });
  await konfirmasi.getByLabel('Ketik HAPUS').fill('HAPUS');
  await Promise.all([
    page.waitForEvent('load'),
    konfirmasi.getByRole('button', { name: 'Hapus sekarang' }).click(),
  ]);
  await tungguSiap(page);
  await expect(page.locator('[data-widget="tugas"]').getByText('Tugas cadangan uji')).toHaveCount(
    0,
  );

  await page.getByRole('button', { name: 'Pengaturan' }).click();
  const dialog2 = page.getByRole('dialog', { name: 'PENGATURAN' });
  await dialog2.getByLabel('Berkas cadangan').setInputFiles(jalur);
  const impor = page.getByRole('dialog', { name: 'IMPOR CADANGAN' });
  await expect(impor.getByText('Data saat ini akan diganti. Lanjutkan?')).toBeVisible();
  await Promise.all([
    page.waitForEvent('load'),
    impor.getByRole('button', { name: 'Lanjutkan' }).click(),
  ]);
  await tungguSiap(page);
  await expect(page.locator('[data-widget="tugas"]').getByText('Tugas cadangan uji')).toBeVisible();
});

test('cadangan: file tidak valid ditolak dengan toast', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByLabel('Berkas cadangan').setInputFiles({
    name: 'rusak.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"aplikasi":"lain"}'),
  });
  await expect(page.getByText('File cadangan tidak valid.')).toBeVisible();
});
