import { bukaPanel, bukaPengaturan, expect, test } from './bantuan';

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

test('dok menampilkan dan menyembunyikan panel', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-widget="tugas"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tugas', exact: true }).click();
  await expect(page.locator('[data-widget="tugas"]')).toBeVisible();
  await page.getByRole('button', { name: 'Tugas', exact: true }).click();
  await expect(page.locator('[data-widget="tugas"]')).toHaveCount(0);
});

test('tata letak versi lama: panel ditutup, posisi catatan dipertahankan', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('dp:tata-letak')) return;
    const s = { xRel: 0.4, yRel: 0.5, lebar: 200, tinggi: 160, terlihat: true, diciutkan: false };
    const catatan = [{ id: 'a', teks: 'lama', warna: 'kuning', dibuat: 1 }];
    localStorage.setItem('dp:catatan', JSON.stringify({ state: { daftar: catatan }, version: 1 }));
    localStorage.setItem(
      'dp:tata-letak',
      JSON.stringify({
        state: { widget: { tugas: { ...s, z: 11 }, 'catatan:a': { ...s, z: 12 } }, zTertinggi: 12 },
        version: 1,
      }),
    );
  });
  await page.goto('/');
  const catatan = page.locator('[data-widget="catatan:a"]');
  await expect(catatan).toBeVisible();
  expect(Math.round((await catatan.boundingBox())!.x)).toBe(Math.round(0.4 * (1920 - 104)));
  await expect(page.locator('[data-widget="tugas"]')).toHaveCount(0);
  await expect(page.locator('[data-widget="jam"]')).toBeVisible();
});

test('mode ringkas menumpuk widget pada viewport sempit', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 1000 });
  await page.goto('/');
  await expect(page.locator('[data-ringkas="1"]')).toBeVisible();
  await bukaPanel(page, 'Fokus');
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  const pomodoro = (await page.locator('[data-widget="pomodoro"]').boundingBox())!;
  expect(pomodoro.y).toBeGreaterThan(jam.y + jam.height - 1);
});

test('jam dan pomodoro bisa diubah ukuran dengan batas maksimum', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'Fokus');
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

test('dok tidak tertutup taskbar saat menjadi wallpaper', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(screen, 'height', { get: () => innerHeight });
    Object.defineProperty(screen, 'availHeight', { get: () => innerHeight - 48 });
  });
  await page.goto('/');
  const batas = page.viewportSize()!.height - 48;
  const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
  expect(papan.y).toBeGreaterThanOrEqual(0);
  expect(papan.y + papan.height).toBeLessThanOrEqual(batas);
});

test('dok berada di samping kanan dan tidak menutupi panel', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'Fokus');
  const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
  const fokus = (await page.locator('[data-widget="pomodoro"]').boundingBox())!;
  expect(papan.height).toBeGreaterThan(papan.width);
  expect(fokus.x + fokus.width).toBeLessThanOrEqual(papan.x);
});

test('dok bisa dipindah ke atas dan tersimpan', async ({ page }) => {
  await page.goto('/');
  const dialog = await bukaPengaturan(page, 'Tampilan');
  await dialog.getByLabel('Posisi dok').selectOption('atas');
  await page.keyboard.press('Escape');
  await page.reload();
  const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  expect(papan.y).toBeLessThan(40);
  expect(jam.y).toBeGreaterThanOrEqual(papan.y + papan.height);
});

test('panel mengikuti geseran cepat walau tanda tombol tetikus hilang', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'Tugas');
  const tugas = page.locator('[data-widget="tugas"]');
  const awal = (await tugas.boundingBox())!;
  const x = awal.x + 100;
  const y = awal.y + 20;
  // Aplikasi wallpaper dapat meneruskan gerak tetikus tanpa buttons, tidak seperti page.mouse.
  const cdp = await page.context().newCDPSession(page);
  const kirim = (type: 'mouseMoved' | 'mousePressed' | 'mouseReleased', dx: number, dy: number) =>
    cdp.send('Input.dispatchMouseEvent', {
      type,
      x: x + dx,
      y: y + dy,
      button: type === 'mouseMoved' ? 'none' : 'left',
      buttons: type === 'mousePressed' ? 1 : 0,
      clickCount: type === 'mouseMoved' ? 0 : 1,
    });
  const geseran = async () => {
    const b = (await tugas.boundingBox())!;
    return [Math.round(b.x - awal.x), Math.round(b.y - awal.y)];
  };
  await kirim('mouseMoved', 0, 0);
  await kirim('mousePressed', 0, 0);
  await kirim('mouseMoved', 150, 120);
  await kirim('mouseMoved', 300, 240);
  await expect.poll(geseran).toEqual([300, 240]);
  await kirim('mouseReleased', 300, 240);
  await kirim('mouseMoved', 200, 200);
  await page.waitForTimeout(100);
  expect(await geseran()).toEqual([300, 240]);
});

for (const [lebar, tinggi] of [
  [1920, 1080],
  [1366, 768],
]) {
  test(`panel dan dok punya jarak dari taskbar di ${lebar}x${tinggi}`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: tinggi });
    await page.addInitScript(() => {
      Object.defineProperty(screen, 'height', { get: () => innerHeight });
      Object.defineProperty(screen, 'availHeight', { get: () => innerHeight - 48 });
    });
    await page.goto('/');
    await bukaPanel(page, 'Tugas');
    const tugas = page.locator('[data-widget="tugas"]');
    const awal = (await tugas.boundingBox())!;
    await page.mouse.move(awal.x + 100, awal.y + 20);
    await page.mouse.down();
    await page.mouse.move(awal.x + 100, tinggi - 5, { steps: 3 });
    await page.mouse.up();
    const batas = tinggi - 48 - 24;
    const panel = (await tugas.boundingBox())!;
    expect(Math.round(panel.y + panel.height)).toBe(batas);
    const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
    expect(papan.y).toBeGreaterThanOrEqual(0);
    expect(papan.y + papan.height).toBeLessThanOrEqual(batas + 1);
  });
}
