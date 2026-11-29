import { expect, test, tungguSiap } from './bantuan';

test.use({ dataContoh: true });

test('tidak ada galat konsol atau galat halaman saat memuat normal', async ({ page }) => {
  const galat: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => galat.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => galat.push(`requestfailed: ${r.url()}`));
  await page.goto('/');
  await tungguSiap(page);
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await page.keyboard.press('Escape');
  expect(galat).toEqual([]);
});
