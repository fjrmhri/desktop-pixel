import { expect, klikStage, test, tungguSiap } from './bantuan';

test('tombol dok mengganti latar, tersimpan, dan posisi karakter tetap', async ({ page }) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-latar', 'fuji');
  for (const id of ['kyoto', 'amalfi', 'venesia', 'kamar', 'fuji', 'kyoto']) {
    await page.getByRole('button', { name: 'Ganti latar' }).click();
    await expect(wadah).toHaveAttribute('data-latar', id);
  }
  const pose = await wadah.getAttribute('data-pose');
  await klikStage(page, 240, 175);
  await expect(wadah).not.toHaveAttribute('data-pose', pose!);
  await page.reload();
  await tungguSiap(page);
  await expect(wadah).toHaveAttribute('data-latar', 'kyoto');
});

test('latar dipilih dari Pengaturan', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByRole('radio', { name: 'Kanal Venesia' }).check({ force: true });
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-latar', 'venesia');
});

test('ganti otomatis berpindah saat jeda terlewati', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'dp:pengaturan',
      JSON.stringify({ state: { latar: 'amalfi', jedaLatar: 'jam', latarSejak: 0 }, version: 1 }),
    );
  });
  await page.goto('/');
  await tungguSiap(page);
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-latar', 'venesia');
});

test('berkas latar gagal dimuat: kembali ke kamar', async ({ page }) => {
  await page.route('**/aset/latar/**', (r) => r.abort());
  await page.goto('/?debug=1&widget=0');
  await tungguSiap(page);
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-latar', 'kamar');
});
