import { expect, klikStage, test, tungguSiap } from './bantuan';

test('kucing: klik menimbulkan reaksi', async ({ page }) => {
  await page.goto('/?debug=1&seed=3&widget=0');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).not.toHaveAttribute('data-kucing', 'jalan', { timeout: 15_000 });
  const x = Number(await wadah.getAttribute('data-kucing-x'));
  expect(x).toBeGreaterThanOrEqual(110);
  expect(x).toBeLessThanOrEqual(360);
  await klikStage(page, x, 258 - 8);
  await expect(wadah).toHaveAttribute('data-kucing', 'reaksi');
  await expect(wadah).not.toHaveAttribute('data-kucing', 'reaksi', { timeout: 5_000 });
});
