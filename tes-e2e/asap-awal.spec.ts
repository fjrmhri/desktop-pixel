import { expect, test } from '@playwright/test';

test('halaman memuat dengan judul Desktop Pixel', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Desktop Pixel');
  await expect(page.getByRole('navigation', { name: 'Dok' })).toBeVisible();
});
