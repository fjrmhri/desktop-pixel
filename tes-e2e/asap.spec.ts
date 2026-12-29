import { readFileSync } from 'node:fs';
import { bukaPanel, expect, klikStage, test, tungguSiap } from './bantuan';

const daftarAset = JSON.parse(readFileSync('public/aset/daftar-aset.json', 'utf8')) as {
  ruangan: string | null;
};

test('asap: adegan, widget, dan dok tampil', async ({ page }) => {
  await page.goto('/?debug=1&cuaca=cerah&fase=siang&seed=1&beku=1&latar=kamar');
  await tungguSiap(page);
  await expect(page).toHaveTitle('Desktop Pixel');
  await expect(page.locator('[data-siap] canvas')).toBeVisible();
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-fase', 'siang');
  await expect(wadah).toHaveAttribute('data-cuaca', 'cerah');
  await expect(wadah).toHaveAttribute('data-ruangan', daftarAset.ruangan ? 'gambar' : 'prosedural');
  await expect(page.locator('[data-widget]')).toHaveCount(1);
  await expect(page.locator('[data-widget="jam"]')).toBeVisible();
  for (const [id, nama] of [
    ['kalender', 'Kalender'],
    ['tugas', 'Tugas'],
    ['pomodoro', 'Fokus'],
    ['jurnal', 'Jurnal'],
    ['musik', 'Musik'],
    ['github', 'GitHub'],
    ['token', 'Token'],
    ['komputer', 'Komputer'],
  ]) {
    await bukaPanel(page, nama);
    await expect(page.locator(`[data-widget="${id}"]`)).toBeVisible();
  }
  await expect(page.getByRole('navigation', { name: 'Dok' })).toBeVisible();
});

test('klik karakter mengganti pose', async ({ page }) => {
  await page.goto('/?debug=1&widget=0&seed=2');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-pose', 'kerja');
  await klikStage(page, 240, 175);
  await expect(wadah).toHaveAttribute('data-pose', 'istirahat');
});
