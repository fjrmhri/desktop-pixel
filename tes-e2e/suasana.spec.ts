import { expect, test, tungguSiap } from './bantuan';

test('suara suasana: aktif dari pengaturan, tersimpan, berjalan tanpa galat saat badai', async ({
  page,
}) => {
  const galat: string[] = [];
  page.on('pageerror', (e) => galat.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(m.text());
  });
  await page.addInitScript(() => {
    const w = window as unknown as { __sumberAudio: number };
    w.__sumberAudio = 0;
    const asli = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function (this: AudioContext) {
      w.__sumberAudio++;
      return asli.call(this);
    };
  });
  const hitung = () =>
    page.evaluate(() => (window as unknown as { __sumberAudio: number }).__sumberAudio);
  await page.goto('/?debug=1&cuaca=badai&intensitas=lebat&fase=malam&seed=2');
  await tungguSiap(page);

  await page.getByRole('button', { name: 'Pengaturan' }).click();
  const dialog = page.getByRole('dialog', { name: 'PENGATURAN' });
  const saklar = dialog.getByRole('switch', { name: 'Suara hujan & kota' });
  await expect(saklar).not.toBeChecked();
  const volume = dialog.getByLabel('Volume suasana');
  await expect(volume).toBeDisabled();
  await saklar.check();
  await expect(volume).toBeEnabled();
  await volume.fill('30');
  await page.keyboard.press('Escape');
  await page.mouse.click(960, 900);
  await page.waitForTimeout(500);
  const awal = await hitung();
  await page.waitForTimeout(2000);
  expect((await hitung()) - awal).toBeGreaterThan(30);

  await page.reload();
  await tungguSiap(page);
  await page.getByRole('button', { name: 'Pengaturan' }).click();
  const lagi = page.getByRole('dialog', { name: 'PENGATURAN' });
  await expect(lagi.getByRole('switch', { name: 'Suara hujan & kota' })).toBeChecked();
  await expect(lagi.getByLabel('Volume suasana')).toHaveValue('30');
  await page.keyboard.press('Escape');
  await page.mouse.click(960, 900);
  await page.waitForTimeout(1500);
  expect(galat).toEqual([]);
});
