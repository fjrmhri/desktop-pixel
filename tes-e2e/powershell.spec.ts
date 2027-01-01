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
  await page.getByRole('button', { name: 'Buka PowerShell admin' }).click();
  await expect(page.getByText('PowerShell admin dibuka.')).toBeVisible();
  expect(metode).toEqual(['POST']);
});

test('tombol PowerShell menjelaskan bila program lokal tidak berjalan', async ({ page }) => {
  await page.route(ALAMAT_POWERSHELL, (route) => route.abort());
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Buka PowerShell admin' }).click();
  await expect(page.getByText('Pemakaian AI tidak menjawab.')).toBeVisible();
});

test('tombol PowerShell memberi petunjuk selama izin administrator ditunggu', async ({ page }) => {
  let jawab = () => {};
  const dijawab = new Promise<void>((r) => (jawab = r));
  await page.route(ALAMAT_POWERSHELL, async (route) => {
    await dijawab;
    await route.fulfill({ json: { powershell: 'dibatalkan' } });
  });
  await page.goto('/');
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Buka PowerShell admin' }).click();
  await expect(page.getByText('klik ikon perisai di taskbar')).toBeVisible();
  jawab();
  await expect(page.getByText('Izin administrator ditolak.')).toBeVisible();
  await expect(page.getByText('klik ikon perisai di taskbar')).toBeHidden();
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
