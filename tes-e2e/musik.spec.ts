import { bukaPanel, expect, test, tombolDok, tungguSiap } from './bantuan';

test('musik: memuat daftar, ganti genre, putar, dan lagu berikutnya', async ({ page, request }) => {
  const daftar = await (await request.get('/musik/daftar-musik.json')).json();
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'musik');
  const musik = page.locator('[data-widget="musik"]');
  await expect(musik).toBeVisible();
  const judul = musik.locator('[data-judul-lagu]');
  await expect(judul).not.toHaveText('Memuat musik…');
  await expect(judul).not.toHaveText('Musik belum tersedia');
  await expect(musik.getByText(`1/${daftar.chill.length}`)).toBeVisible();
  const awal = await judul.textContent();

  await musik.getByRole('tab', { name: 'JAZZY' }).click();
  await expect(judul).not.toHaveText(awal ?? '');

  await musik.getByRole('button', { name: 'Putar musik' }).click();
  await expect(musik.getByRole('button', { name: 'Jeda musik' })).toBeVisible();
  await musik.getByRole('button', { name: 'Lagu berikutnya' }).click();
  await expect(musik.getByText(`2/${daftar.jazzy.length}`)).toBeVisible();
  await musik.getByRole('button', { name: 'Jeda musik' }).click();
  await expect(musik.getByRole('button', { name: 'Putar musik' })).toBeVisible();

  await page.reload();
  await tungguSiap(page);
  await expect(
    page.locator('[data-widget="musik"]').getByRole('tab', { name: 'JAZZY' }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.locator('[data-widget="musik"]').getByText(`2/${daftar.jazzy.length}`),
  ).toBeVisible();
});

test('dok menandai Suasana saat musik berjalan dan panelnya tertutup', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'musik');
  const musik = page.locator('[data-widget="musik"]');
  const suasana = tombolDok(page, 'Suasana');
  await musik.getByRole('button', { name: 'Putar musik' }).click();
  await expect(musik.getByRole('button', { name: 'Jeda musik' })).toBeVisible();
  await expect(suasana).not.toHaveAttribute('data-musik');

  await bukaPanel(page, 'latar');
  await page.locator('[data-widget="latar"]').getByRole('button', { name: 'Tutup' }).click();
  await expect(suasana).toHaveAttribute('data-musik', 'true');
  await expect(suasana).toHaveCSS('box-shadow', /inset/);

  // Menekan ikon bertanda membuka tab Musik walau tab terakhirnya Latar.
  await suasana.click();
  await expect(musik).toBeVisible();
  await expect(suasana).not.toHaveAttribute('data-musik');
  await suasana.click();
  await page.getByRole('button', { name: 'Jeda musik' }).click();
  await expect(suasana).not.toHaveAttribute('data-musik');
});
