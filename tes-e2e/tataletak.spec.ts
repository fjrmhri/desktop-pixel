import { expect, test } from './bantuan';

test('seret bar judul Jam lalu reload mempertahankan posisi', async ({ page }) => {
  await page.goto('/');
  const jam = page.locator('[data-widget="jam"]');
  await expect(jam).toBeVisible();
  const bar = jam.getByRole('toolbar');
  const awal = (await jam.boundingBox())!;
  const bb = (await bar.boundingBox())!;
  const x = bb.x + 40;
  const y = bb.y + bb.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 50, y + 25, { steps: 5 });
  await page.mouse.move(x + 100, y + 50, { steps: 5 });
  await page.mouse.up();
  const sesudah = (await jam.boundingBox())!;
  expect(Math.abs(sesudah.x - (awal.x + 100))).toBeLessThanOrEqual(2);
  expect(Math.abs(sesudah.y - (awal.y + 50))).toBeLessThanOrEqual(2);

  await page.reload();
  const setelahReload = (await page.locator('[data-widget="jam"]').boundingBox())!;
  expect(Math.abs(setelahReload.x - sesudah.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(setelahReload.y - sesudah.y)).toBeLessThanOrEqual(2);
});

test('dok menyembunyikan dan menampilkan widget', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-widget="tugas"]')).toBeVisible();
  await page.getByRole('button', { name: 'Tugas', exact: true }).click();
  await expect(page.locator('[data-widget="tugas"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tugas', exact: true }).click();
  await expect(page.locator('[data-widget="tugas"]')).toBeVisible();
});

test('mode ringkas menumpuk widget pada viewport sempit', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 1000 });
  await page.goto('/');
  await expect(page.locator('[data-ringkas="1"]')).toBeVisible();
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  const pomodoro = (await page.locator('[data-widget="pomodoro"]').boundingBox())!;
  expect(pomodoro.y).toBeGreaterThan(jam.y + jam.height - 1);
});

test('jam dan pomodoro bisa diubah ukuran dengan batas maksimum', async ({ page }) => {
  await page.goto('/');
  for (const [id, maksW, maksH] of [
    ['jam', 480, 260],
    ['pomodoro', 460, 400],
  ] as const) {
    const w = page.locator(`[data-widget="${id}"]`);
    const awal = (await w.boundingBox())!;
    const x = awal.x + awal.width - 4;
    const y = awal.y + awal.height - 4;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y - 40, { steps: 4 });
    await page.mouse.move(x + 400, y + 400, { steps: 6 });
    await page.mouse.up();
    const sesudah = (await w.boundingBox())!;
    expect(sesudah.width).toBeGreaterThan(awal.width);
    expect(sesudah.width).toBeLessThanOrEqual(maksW + 1);
    expect(sesudah.height).toBeLessThanOrEqual(maksH + 1);
  }
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  await page.reload();
  const lagi = (await page.locator('[data-widget="jam"]').boundingBox())!;
  expect(Math.abs(lagi.width - jam.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(lagi.height - jam.height)).toBeLessThanOrEqual(2);
});
