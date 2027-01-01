import { ALAMAT_POWERSHELL } from '../src/logika/powershell';
import { expect, test, tungguSiap } from './bantuan';

test('tombol PowerShell meminta program lokal membuka PowerShell', async ({ page }) => {
  const metode: string[] = [];
  await page.route(ALAMAT_POWERSHELL, (route) => {
    metode.push(route.request().method());
    return route.fulfill({ json: { powershell: 'dibuka' } });
  });
  await page.goto('/');
  await tungguSiap(page);
  expect(metode).toEqual([]);
  const jawaban = page.waitForResponse(ALAMAT_POWERSHELL);
  await page.getByRole('button', { name: 'Buka PowerShell admin' }).click();
  await (await jawaban).finished();
  expect(metode).toEqual(['POST']);
  // Pemberitahuan muncul seketika dan bertahan 5 detik, jadi jeda singkat cukup untuk melihatnya.
  await page.waitForTimeout(500);
  await expect(page.getByRole('status').filter({ hasText: /\S/ })).toHaveCount(0);
});

test('tombol PowerShell menjelaskan bila program lokal tidak berjalan', async ({ page }) => {
  await page.route(ALAMAT_POWERSHELL, (route) => route.abort());
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Buka PowerShell admin' }).click();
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
