import {
  bukaPengaturan,
  bukaPanel,
  expect,
  klikStage,
  pilihLainnya,
  test,
  pilihDari,
  tungguSiap,
} from './bantuan';

test.use({ jenisLatar: 'pixel' });

test('tab Latar: pilih latar, waktu, dan cuaca', async ({ page }) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  await bukaPanel(page, 'latar');
  const adegan = page.locator('[data-siap]');
  await page
    .getByRole('group', { name: 'Pilih latar' })
    .getByRole('button', { name: 'Pesisir Amalfi' })
    .click();
  await expect(adegan).toHaveAttribute('data-latar', 'amalfi');
  const waktu = page.getByRole('group', { name: 'Waktu' });
  await expect(waktu).toContainText('Ikut jam');
  await waktu.getByRole('button', { name: 'Waktu sebelumnya' }).click();
  await expect(waktu).toContainText('Malam');
  await expect(adegan).toHaveAttribute('data-fase', 'malam');
  await waktu.getByRole('button', { name: 'Waktu berikutnya' }).click();
  await expect(waktu).toContainText('Ikut jam');
  const cuaca = page.getByRole('group', { name: 'Cuaca' });
  for (let i = 0; i < 4; i++) await cuaca.getByRole('button', { name: 'Cuaca berikutnya' }).click();
  await expect(cuaca).toContainText('Hujan lebat');
  await expect(adegan).toHaveAttribute('data-cuaca', 'hujan');
});

test('sembunyikan semua panel lewat dok dan tombol H, tersimpan', async ({ page }) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  await pilihLainnya(page, 'Sembunyikan panel');
  await expect(page.locator('[data-widget]')).toHaveCount(0);
  await page.reload();
  await tungguSiap(page);
  await expect(page.locator('[data-widget]')).toHaveCount(0);
  await page.keyboard.press('h');
  await expect(page.locator('[data-widget="jam"]')).toBeVisible();
  await bukaPanel(page, 'tugas');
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
  await bukaPengaturan(page);
  await pilihDari(page, 'Tema panel', 'Terang');
  await expect(akar).toHaveAttribute('data-tema', 'terang');
});

test('tombol latar berikutnya mengganti latar, tersimpan, dan posisi karakter tetap', async ({
  page,
}) => {
  await page.goto('/?debug=1&seed=2');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-latar', 'fuji');
  await bukaPanel(page, 'latar');
  for (const id of ['kyoto', 'amalfi', 'venesia', 'kamar', 'fuji', 'kyoto']) {
    await page.getByRole('button', { name: 'Latar berikutnya' }).click();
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
  await bukaPengaturan(page);
  await page.getByRole('radio', { name: 'Kanal Venesia' }).check({ force: true });
  await expect(page.locator('[data-siap]')).toHaveAttribute('data-latar', 'venesia');
});

test('ganti otomatis berpindah saat jeda terlewati', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'dp:pengaturan',
      JSON.stringify({
        state: { jenisLatar: 'pixel', latar: 'amalfi', jedaLatar: 'jam', latarSejak: 0 },
        version: 1,
      }),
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
