import { expect, klikStage, test, tungguSiap } from './bantuan';

test('pomodoro: mode uji selesai -> sesi +1, tab istirahat; klik karakter mengganti pose', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto('/?debug=1&seed=1');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  const pomo = page.locator('[data-widget="pomodoro"]');

  await pomo.getByRole('button', { name: 'coba mode uji (10 detik)' }).click();
  await expect(pomo.getByRole('timer')).toHaveText('00:10');
  await pomo.getByRole('button', { name: 'MULAI' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'kerja');
  await expect(pomo.getByRole('button', { name: 'JEDA' })).toBeVisible();

  await page.waitForTimeout(11_000);
  await expect(pomo.getByText('1 sesi hari ini')).toBeVisible();
  await expect(pomo.getByRole('tab', { name: 'ISTIRAHAT' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(pomo.getByRole('button', { name: 'MULAI' })).toBeVisible();

  await klikStage(page, 240, 175);
  await expect(wadah).toHaveAttribute('data-pose', 'istirahat');
});

test('pomodoro: istirahat berjalan mengubah pose karakter menjadi istirahat', async ({ page }) => {
  await page.goto('/?debug=1&seed=1');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  const pomo = page.locator('[data-widget="pomodoro"]');
  await pomo.getByRole('button', { name: 'coba mode uji (10 detik)' }).click();
  await pomo.getByRole('tab', { name: 'ISTIRAHAT' }).click();
  await pomo.getByRole('button', { name: 'MULAI' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'istirahat');
  await pomo.getByRole('button', { name: 'JEDA' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'kerja');
});
