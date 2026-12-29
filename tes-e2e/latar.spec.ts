import { bukaPanel, expect, klikStage, test, tungguSiap } from './bantuan';

test('panel Suasana di dok: pilih latar, waktu, dan cuaca, tutup dengan Escape', async ({
  page,
}) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  const pemicu = page.getByRole('button', { name: 'Suasana', exact: true });
  await pemicu.click();
  const panel = page.getByRole('group', { name: 'Pilih latar' });
  await panel.getByRole('button', { name: 'Pesisir Amalfi' }).click();
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-latar', 'amalfi');
  await page.getByRole('button', { name: 'Malam', exact: true }).click();
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-fase', 'malam');
  await page.getByRole('button', { name: 'Hujan lebat' }).click();
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-cuaca', 'hujan');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(pemicu).toBeFocused();
});

test('sembunyikan semua panel lewat dok dan tombol H, tersimpan', async ({ page }) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Sembunyikan panel' }).click();
  await expect(page.locator('[data-widget]')).toHaveCount(0);
  await page.reload();
  await tungguSiap(page);
  await expect(page.locator('[data-widget]')).toHaveCount(0);
  await page.keyboard.press('h');
  await expect(page.locator('[data-widget="jam"]')).toBeVisible();
  await bukaPanel(page, 'Tugas');
  await page.getByPlaceholder('Tulis tugas, lalu Enter').pressSequentially('halo');
  await expect(page.locator('[data-widget="jam"]')).toBeVisible();
});

test('mode gelap sistem: panel gelap di siang hari dan mengikuti perubahan', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/?debug=1&fase=siang&cuaca=cerah');
  await tungguSiap(page);
  const akar = page.locator('[data-tema]');
  await expect(akar).toHaveAttribute('data-tema', 'gelap');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(akar).toHaveAttribute('data-tema', 'terang');
});

test('tema panel: otomatis gelap saat malam, bisa dipaksa terang', async ({ page }) => {
  await page.goto('/?debug=1&fase=malam');
  await tungguSiap(page);
  const akar = page.locator('[data-tema]');
  await expect(akar).toHaveAttribute('data-tema', 'gelap');
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.getByLabel('Tema panel').selectOption('terang');
  await expect(akar).toHaveAttribute('data-tema', 'terang');
});

test('tombol latar berikutnya mengganti latar, tersimpan, dan posisi karakter tetap', async ({
  page,
}) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-latar', 'fuji');
  await page.getByRole('button', { name: 'Suasana', exact: true }).click();
  for (const id of ['kyoto', 'amalfi', 'venesia', 'kamar', 'fuji', 'kyoto']) {
    await page.getByRole('button', { name: 'Latar berikutnya' }).click();
    await expect(wadah).toHaveAttribute('data-latar', id);
  }
  const pose = await wadah.getAttribute('data-pose');
  await page.keyboard.press('Escape');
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
