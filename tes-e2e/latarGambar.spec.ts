import { bukaPanel, bukaPengaturan, expect, test, tungguSiap } from './bantuan';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="40"><rect width="64" height="40" fill="white"/></svg>`;
const gambar = { name: 'latar.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(SVG) };

test('bawaan: latar hitam tanpa adegan pixel, gambar dipilih lalu tersimpan', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await expect(page.locator('[data-jenis-latar="gambar"]')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  const latar = page.locator('[data-latar="gambar"]');
  await expect(page.getByRole('button', { name: 'Pilih gambar latar' })).toBeVisible();

  await page.getByLabel('Berkas gambar latar').setInputFiles(gambar);
  await expect(latar.locator('img')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pilih gambar latar' })).toHaveCount(0);

  await page.reload();
  await expect(latar.locator('img')).toBeVisible();
  expect(await latar.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(64);

  await bukaPanel(page, 'latar');
  await page.getByRole('button', { name: 'Hapus gambar' }).click();
  await expect(latar.locator('img')).toHaveCount(0);
  await page.reload();
  await tungguSiap(page);
  await expect(latar.locator('img')).toHaveCount(0);
});

test('berkas yang bukan gambar ditolak dan gambar lama tetap dipakai', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  const latar = page.locator('[data-latar="gambar"]');
  await page.getByLabel('Berkas gambar latar').setInputFiles(gambar);
  await expect(latar.locator('img')).toBeVisible();
  const dialog = await bukaPengaturan(page);
  await dialog
    .getByLabel('Berkas gambar latar')
    .setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('bukan gambar') });
  await expect(page.getByText('Berkas ini bukan gambar yang bisa dibuka.')).toBeVisible();
  await expect(latar.locator('img')).toBeVisible();
});

test('hapus semua data ikut menghapus gambar', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  const latar = page.locator('[data-latar="gambar"]');
  await page.getByLabel('Berkas gambar latar').setInputFiles(gambar);
  await expect(latar.locator('img')).toBeVisible();
  const dialog = await bukaPengaturan(page, 'Data');
  await dialog.getByRole('button', { name: 'Hapus semua data' }).click();
  await page.getByLabel('Ketik HAPUS').fill('HAPUS');
  await Promise.all([
    page.waitForEvent('load'),
    page.getByRole('button', { name: 'Hapus sekarang' }).click(),
  ]);
  await tungguSiap(page);
  await expect(latar.locator('img')).toHaveCount(0);
});

test('latar pixel bisa dipilih lagi dan pilihannya tersimpan', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'latar');
  await page.getByRole('tab', { name: 'Pixel' }).click();
  await expect(page.locator('[data-siap="1"] canvas')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-siap="1"] canvas')).toBeVisible();
  await page.getByRole('tab', { name: 'Gambar' }).click();
  await expect(page.locator('[data-siap] canvas')).toHaveCount(0);
});

test('gambar baru hilang dari layar setelah benar-benar terhapus', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  const latar = page.locator('[data-latar="gambar"]');
  await page.getByLabel('Berkas gambar latar').setInputFiles(gambar);
  await expect(latar.locator('img')).toBeVisible();
  await bukaPanel(page, 'latar');

  await page.evaluate(
    () =>
      new Promise<void>((siap) => {
        const minta = indexedDB.open('dp-latar');
        minta.onsuccess = () => {
          const tempat = minta.result.transaction('gambar', 'readwrite').objectStore('gambar');
          const batas = performance.now() + 1500;
          const tahan = () => {
            if (performance.now() < batas) tempat.count().onsuccess = tahan;
            else minta.result.close();
          };
          tahan();
          siap();
        };
      }),
  );
  await page.getByRole('button', { name: 'Hapus gambar' }).click();
  await expect(latar.locator('img')).toHaveCount(0);
  await page.reload();
  await tungguSiap(page);
  await expect(latar.locator('img')).toHaveCount(0);
});
