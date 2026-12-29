import { expect, test, tungguSiap } from './bantuan';

test.use({ dataContoh: true });

async function elemenTanpaNama(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const buruk: string[] = [];
    document.querySelectorAll('button, input, select, textarea').forEach((el) => {
      if (el instanceof HTMLInputElement && (el.type === 'hidden' || el.hidden)) return;
      const e = el as HTMLElement;
      const label = e.getAttribute('aria-label') || e.getAttribute('title');
      const teks = (e.innerText || '').trim();
      const labelEl = (el as HTMLInputElement).labels?.length ?? 0;
      const placeholder = e.getAttribute('placeholder');
      if (!label && !teks && !labelEl && !placeholder) buruk.push(e.outerHTML.slice(0, 120));
    });
    return buruk;
  });
}

test('semua kontrol interaktif punya nama aksesibel', async ({ page }) => {
  await page.goto('/');
  await tungguSiap(page);
  expect(await elemenTanpaNama(page)).toEqual([]);
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  await expect(page.getByRole('dialog', { name: 'PENGATURAN' })).toBeVisible();
  expect(await elemenTanpaNama(page)).toEqual([]);
});

test('urutan tab dimulai dari dok dan modal menjebak fokus serta kembali ke pemicu', async ({
  page,
}) => {
  await page.goto('/');
  await tungguSiap(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('navigation', { name: 'Dok' }).locator(':focus')).toHaveCount(1);

  const pemicu = page.getByRole('button', { name: 'Pengaturan' });
  await pemicu.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'PENGATURAN' });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const di = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    expect(di).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(pemicu).toBeFocused();
});

test('preferensi kurangi gerak tetap memuat adegan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?debug=1&seed=1&widget=0');
  await tungguSiap(page);
  await expect(page.locator('[data-siap] canvas')).toBeVisible();
});
