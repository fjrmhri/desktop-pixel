import { expect, test, tungguSiap } from './bantuan';

test('cuaca nyata dari API (mock kode 63) memengaruhi adegan', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  await expect(wadah).toHaveAttribute('data-cuaca', 'hujan');
  await expect(wadah).toHaveAttribute('data-intensitas', 'sedang');
  await expect(page.locator('[data-widget="jam"]')).toContainText('Hujan sedang · Pekanbaru');
});
