import {
  bukaPanel,
  bukaPengaturan,
  expect,
  klikStage,
  test,
  tombolDok,
  tungguSiap,
} from './bantuan';

test.use({ jenisLatar: 'pixel' });

async function nyalakanModeUji(page: import('@playwright/test').Page) {
  const dialog = await bukaPengaturan(page, 'Fokus');
  await dialog.getByRole('switch', { name: 'Mode uji (10 detik)' }).check();
  await page.keyboard.press('Escape');
}

test('pomodoro: mode uji selesai -> sesi +1, tab istirahat; klik karakter mengganti pose', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto('/?debug=1&seed=1');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  const pomo = page.locator('[data-widget="pomodoro"]');

  await nyalakanModeUji(page);
  await bukaPanel(page, 'pomodoro');
  await expect(pomo.getByRole('timer')).toHaveText('00:10');
  await pomo.getByRole('button', { name: 'Mulai' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'kerja');
  await expect(pomo.getByRole('button', { name: 'Jeda' })).toBeVisible();
  await expect(tombolDok(page, 'Fokus')).toHaveText(/^00:\d\dFokus$/);

  await page.waitForTimeout(11_000);
  await expect(pomo.getByText('1 sesi hari ini')).toBeVisible();
  await expect(pomo.getByRole('tab', { name: 'Istirahat' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(pomo.getByRole('button', { name: 'Mulai' })).toBeVisible();

  await klikStage(page, 240, 175);
  await expect(wadah).toHaveAttribute('data-pose', 'istirahat');
});

test('pomodoro: istirahat berjalan mengubah pose karakter menjadi istirahat', async ({ page }) => {
  await page.goto('/?debug=1&seed=1');
  await tungguSiap(page);
  const wadah = page.locator('[data-siap]');
  const pomo = page.locator('[data-widget="pomodoro"]');
  await nyalakanModeUji(page);
  await bukaPanel(page, 'pomodoro');
  await pomo.getByRole('tab', { name: 'Istirahat' }).click();
  await pomo.getByRole('button', { name: 'Mulai' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'istirahat');
  await pomo.getByRole('button', { name: 'Jeda' }).click();
  await expect(wadah).toHaveAttribute('data-pose', 'kerja');
});
