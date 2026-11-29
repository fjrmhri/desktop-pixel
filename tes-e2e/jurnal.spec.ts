import { expect, klikStage, test, tungguSiap } from './bantuan';

test('jurnal: klik buku di adegan membuka jurnal, teks tersimpan setelah reload', async ({
  page,
}) => {
  await page.goto('/?debug=1&seed=1');
  await tungguSiap(page);
  const jurnal = page.locator('[data-widget="jurnal"]');
  await page.getByRole('button', { name: 'Jurnal', exact: true }).click();
  await expect(jurnal).toHaveCount(0);

  await klikStage(page, 296, 164);
  await expect(jurnal).toBeVisible();

  await jurnal.getByLabel('Isi jurnal').fill('Hari yang tenang dan produktif.');
  await jurnal.getByRole('button', { name: 'Semangat' }).click();
  await expect(jurnal.getByText('Tersimpan')).toBeVisible();

  await page.reload();
  await tungguSiap(page);
  const setelah = page.locator('[data-widget="jurnal"]');
  await expect(setelah.getByLabel('Isi jurnal')).toHaveValue('Hari yang tenang dan produktif.');
  await expect(setelah.getByRole('button', { name: 'Semangat' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(setelah.getByText('5 kata')).toBeVisible();

  await setelah.getByRole('button', { name: 'Riwayat' }).click();
  await expect(setelah.getByText('Hari yang tenang dan produktif.')).toBeVisible();
});
