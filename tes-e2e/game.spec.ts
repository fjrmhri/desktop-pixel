import { ALAMAT_GAME } from '../src/logika/game';
import { expect, test, tungguSiap } from './bantuan';

test('tombol Game meminta program lokal membuka game', async ({ page }) => {
  const metode: string[] = [];
  await page.route(ALAMAT_GAME, (route) => {
    metode.push(route.request().method());
    return route.fulfill({ json: { game: 'dibuka' } });
  });
  await page.goto('/');
  await tungguSiap(page);
  expect(metode).toEqual([]);
  await page.getByRole('button', { name: 'Buka game' }).click();
  await expect(page.getByText('Game dibuka di jendela terminal.')).toBeVisible();
  expect(metode).toEqual(['POST']);
});

test('tombol Game menjelaskan bila program lokal tidak berjalan', async ({ page }) => {
  await page.route(ALAMAT_GAME, (route) => route.abort());
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Buka game' }).click();
  await expect(page.getByText('Pemakaian AI tidak menjawab.')).toBeVisible();
});

for (const [lebar, tinggi] of [
  [1366, 768],
  [1280, 720],
]) {
  test(`isi dok tidak terpotong di ${lebar}x${tinggi}`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: tinggi });
    await page.goto('/');
    await tungguSiap(page);
    const lebih = await page
      .getByRole('navigation', { name: 'Dok' })
      .evaluate((dok) =>
        [dok.firstElementChild!, ...dok.querySelectorAll('div')].map(
          (e) => e.scrollHeight - e.clientHeight,
        ),
      );
    expect(Math.max(...lebih)).toBeLessThanOrEqual(0);
  });
}
