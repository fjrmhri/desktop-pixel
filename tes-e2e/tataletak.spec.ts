import type { Page } from '@playwright/test';
import { DAFTAR_GRUP } from '../src/logika/grup';
import {
  bukaPanel,
  bukaPengaturan,
  expect,
  pilihDari,
  pilihLainnya,
  test,
  tombolDok,
} from './bantuan';

test('seret bar judul Tugas lalu reload mempertahankan posisi', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'tugas');
  const tugas = page.locator('[data-widget="tugas"]');
  await expect(tugas).toBeVisible();
  const bar = tugas.getByRole('toolbar');
  const awal = (await tugas.boundingBox())!;
  const bb = (await bar.boundingBox())!;
  const x = bb.x + 40;
  const y = bb.y + bb.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 50, y + 25, { steps: 5 });
  await page.mouse.move(x + 100, y + 50, { steps: 5 });
  await page.mouse.up();
  const sesudah = (await tugas.boundingBox())!;
  expect(Math.abs(sesudah.x - (awal.x + 100))).toBeLessThanOrEqual(2);
  expect(Math.abs(sesudah.y - (awal.y + 50))).toBeLessThanOrEqual(2);

  await page.reload();
  const setelahReload = (await page.locator('[data-widget="tugas"]').boundingBox())!;
  expect(Math.abs(setelahReload.x - sesudah.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(setelahReload.y - sesudah.y)).toBeLessThanOrEqual(2);
});

test('dok menampilkan dan menyembunyikan panel', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-widget="tugas"]')).toHaveCount(0);
  await tombolDok(page, 'Harian').click();
  await expect(page.locator('[data-widget="kalender"]')).toBeVisible();
  await tombolDok(page, 'Harian').click();
  await expect(page.locator('[data-widget="kalender"]')).toHaveCount(0);
});

test('tab berganti di tempat yang sama dan tab terakhir diingat', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'kalender');
  expect(await seretBilah(page, 'kalender', 200, 60)).toEqual([200, 60]);
  const kalender = page.locator('[data-widget="kalender"]');
  const jurnal = page.locator('[data-widget="jurnal"]');
  const asal = (await kalender.boundingBox())!;
  await kalender.getByRole('tab', { name: 'Jurnal' }).click();
  await expect(kalender).toHaveCount(0);
  const baru = (await jurnal.boundingBox())!;
  expect(baru).toEqual(asal);

  await tombolDok(page, 'Harian').click();
  await expect(jurnal).toHaveCount(0);
  await page.reload();
  await tombolDok(page, 'Harian').click();
  await expect(jurnal).toBeVisible();
  expect(await jurnal.boundingBox()).toEqual(baru);

  await jurnal.getByRole('tab', { name: 'Tugas' }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.locator('[data-widget="tugas"]').getByRole('tab', { name: 'Tugas' }),
  ).toBeFocused();
});

test('menggeser panel dari tab tidak mengganti tab', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'kalender');
  const kalender = page.locator('[data-widget="kalender"]');
  const awal = (await kalender.boundingBox())!;
  const tab = (await kalender.getByRole('tab', { name: 'Tugas' }).boundingBox())!;
  const [x, y] = [tab.x + tab.width / 2, tab.y + tab.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y + 50, { steps: 4 });
  await page.mouse.up();
  await expect(kalender).toBeVisible();
  const akhir = (await kalender.boundingBox())!;
  expect([Math.round(akhir.x - awal.x), Math.round(akhir.y - awal.y)]).toEqual([90, 50]);
  await kalender.getByRole('tab', { name: 'Tugas' }).click();
  await expect(page.locator('[data-widget="tugas"]')).toBeVisible();
});

test('tata letak versi 2: panel satu grup disatukan tanpa kehilangan tempat', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('dp:tata-letak')) return;
    const s = { yRel: 0.3, lebar: 340, tinggi: 340, terlihat: true, diciutkan: false };
    const widget = {
      kalender: { ...s, xRel: 0.1, z: 11 },
      tugas: { ...s, xRel: 0.4, z: 13 },
      musik: { ...s, xRel: 0.7, tinggi: 264, z: 12 },
    };
    localStorage.setItem(
      'dp:tata-letak',
      JSON.stringify({ state: { widget, zTertinggi: 13 }, version: 2 }),
    );
  });
  await page.goto('/');
  const letakX = async (id: string) =>
    Math.round((await page.locator(`[data-widget="${id}"]`).boundingBox())!.x);
  // Panel ditutup sekali karena ukurannya disamakan.
  await expect(page.locator('[data-widget]')).toHaveCount(1);
  await tombolDok(page, 'Harian').click();
  await tombolDok(page, 'Musik').click();
  await expect(page.locator('[data-widget="kalender"]')).toHaveCount(0);
  expect(await letakX('tugas')).toBe(Math.round(0.4 * (1920 - 104)));
  expect(await letakX('musik')).toBe(Math.round(0.7 * (1920 - 104)));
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
  await bukaPanel(page, 'pomodoro');
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  const pomodoro = (await page.locator('[data-widget="pomodoro"]').boundingBox())!;
  expect(pomodoro.y).toBeGreaterThan(jam.y + jam.height - 1);
});

test('jam dan pomodoro bisa diubah ukuran dengan batas maksimum', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'pomodoro');
  for (const [id, maksW, maksH] of [
    ['jam', 480, 260],
    ['pomodoro', 520, 600],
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
  await bukaPanel(page, 'pomodoro');
  const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
  const fokus = (await page.locator('[data-widget="pomodoro"]').boundingBox())!;
  expect(papan.height).toBeGreaterThan(papan.width);
  expect(fokus.x + fokus.width).toBeLessThanOrEqual(papan.x);
});

test('dok bisa dipindah ke atas dan tersimpan', async ({ page }) => {
  await page.goto('/');
  await bukaPengaturan(page, 'Tampilan');
  await pilihDari(page, 'Posisi dok', 'Atas');
  await page.keyboard.press('Escape');
  await page.reload();
  const papan = (await page.getByRole('navigation', { name: 'Dok' }).boundingBox())!;
  const jam = (await page.locator('[data-widget="jam"]').boundingBox())!;
  expect(papan.y).toBeLessThan(40);
  expect(jam.y).toBeGreaterThanOrEqual(papan.y + papan.height);
});

// Aplikasi wallpaper dapat meneruskan gerak tetikus dengan `buttons` yang salah atau berubah-ubah.
for (const [nama, tanda] of [
  ['hilang', [0, 0]],
  ['hilang setelah gerak pertama', [1, 0]],
  ['berisi tombol lain', [8, 8]],
] as const) {
  test(`panel mengikuti geseran walau tanda tombol tetikus ${nama}`, async ({ page }) => {
    await page.goto('/');
    await bukaPanel(page, 'tugas');
    const tugas = page.locator('[data-widget="tugas"]');
    const awal = (await tugas.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const kirim = (type: string, dx: number, dy: number, buttons = 0) =>
      cdp.send('Input.dispatchMouseEvent', {
        type: type as 'mouseMoved',
        x: awal.x + 100 + dx,
        y: awal.y + 20 + dy,
        button: type === 'mouseMoved' ? 'none' : 'left',
        buttons,
        clickCount: type === 'mouseMoved' ? 0 : 1,
      });
    const geseran = async () => {
      const b = (await tugas.boundingBox())!;
      return [Math.round(b.x - awal.x), Math.round(b.y - awal.y)];
    };
    await kirim('mouseMoved', 0, 0, tanda[1]);
    await kirim('mousePressed', 0, 0, 1 | tanda[1]);
    await kirim('mouseMoved', 5, 5, tanda[0]);
    await kirim('mouseMoved', 150, 120, tanda[1]);
    await kirim('mouseMoved', 300, 240, tanda[1]);
    await expect.poll(geseran).toEqual([300, 240]);
    await kirim('mouseReleased', 300, 240, tanda[1]);
    await kirim('mouseMoved', 200, 200, tanda[1]);
    await page.waitForTimeout(100);
    expect(await geseran()).toEqual([300, 240]);
  });
}

async function seretBilah(page: Page, id: string, dx: number, dy: number) {
  const panel = page.locator(`[data-widget="${id}"]`);
  const awal = (await panel.boundingBox())!;
  await page.mouse.move(awal.x + 100, awal.y + 20);
  await page.mouse.down();
  await page.mouse.move(awal.x + 100 + dx, awal.y + 20 + dy, { steps: 3 });
  await page.mouse.up();
  const akhir = (await panel.boundingBox())!;
  return [Math.round(akhir.x - awal.x), Math.round(akhir.y - awal.y)];
}

test('kunci tata letak lewat tombol dan pintasan K; jam selalu diam', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'tugas');
  expect(await seretBilah(page, 'tugas', 60, 40)).toEqual([60, 40]);
  expect(await seretBilah(page, 'jam', 60, 40)).toEqual([0, 0]);

  await page.keyboard.press('k');
  await tombolDok(page, 'Lainnya').click();
  await expect(page.getByRole('button', { name: 'Buka kunci tata letak' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rapikan panel' })).toBeDisabled();
  await tombolDok(page, 'Lainnya').click();
  expect(await seretBilah(page, 'tugas', 60, 40)).toEqual([0, 0]);
  await page.reload();
  expect(await seretBilah(page, 'tugas', 60, 40)).toEqual([0, 0]);

  await pilihLainnya(page, 'Buka kunci tata letak');
  expect(await seretBilah(page, 'tugas', 60, 40)).toEqual([60, 40]);
});

test('dok bisa diciutkan, tersimpan, dan ditampilkan lagi', async ({ page }) => {
  await page.goto('/');
  const papan = page.getByRole('navigation', { name: 'Dok' });
  await page.getByRole('button', { name: 'Ciutkan dok' }).click();
  await expect(papan.getByRole('button')).toHaveCount(1);
  expect((await papan.boundingBox())!.height).toBeLessThan(60);
  await page.reload();
  await page.getByRole('button', { name: 'Tampilkan dok' }).click();
  await expect(tombolDok(page, 'Harian')).toBeVisible();
  await page.keyboard.press('d');
  await expect(papan.getByRole('button')).toHaveCount(1);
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
    await bukaPanel(page, 'tugas');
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

test.describe('layar laptop 1920x1200 dengan skala 150%', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(screen, 'height', { get: () => innerHeight });
      Object.defineProperty(screen, 'availHeight', { get: () => innerHeight - 48 });
    });
    await page.goto('/');
  });

  const bertumpuk = (page: Page) =>
    page.evaluate(() => {
      const kotak = [...document.querySelectorAll<HTMLElement>('[data-widget]')].map((el) => ({
        id: el.dataset.widget,
        b: el.getBoundingClientRect(),
      }));
      return kotak.flatMap((x, i) =>
        kotak
          .slice(i + 1)
          .filter(
            (y) =>
              x.b.left < y.b.right - 1 &&
              y.b.left < x.b.right - 1 &&
              x.b.top < y.b.bottom - 1 &&
              y.b.top < x.b.bottom - 1,
          )
          .map((y) => `${x.id}-${y.id}`),
      );
    });

  test('panel yang dibuka mencari tempat kosong tanpa menghapus posisi tersimpan', async ({
    page,
  }) => {
    await bukaPanel(page, 'tugas');
    const tugas = page.locator('[data-widget="tugas"]');
    const tersimpan = (await tugas.boundingBox())!;
    await tombolDok(page, 'Harian').click();
    // Pantau digeser ke tempat Harian supaya keduanya berebut.
    await bukaPanel(page, 'github');
    const github = (await page.locator('[data-widget="github"]').boundingBox())!;
    await seretBilah(page, 'github', tersimpan.x - github.x, tersimpan.y - github.y);
    await bukaPanel(page, 'tugas');
    expect(await bertumpuk(page)).toEqual([]);
    expect(await tugas.boundingBox()).not.toEqual(tersimpan);

    for (const nama of ['Harian', 'Pantau']) await tombolDok(page, nama).click();
    await bukaPanel(page, 'tugas');
    expect(await tugas.boundingBox()).toEqual(tersimpan);
  });

  test('ganti tab tidak mengubah ukuran panel dan tidak membuat panel bertumpuk', async ({
    page,
  }) => {
    // Urutan terbalik membuat Harian kehabisan ruang sehingga panel lain harus dirapikan.
    for (const grup of [...DAFTAR_GRUP].reverse()) await tombolDok(page, grup.label).click();
    await expect(page.locator('[data-widget]')).toHaveCount(DAFTAR_GRUP.length + 1);
    expect(await bertumpuk(page)).toEqual([]);
    for (const grup of DAFTAR_GRUP.filter((g) => g.tab.length > 1)) {
      const panel = page.locator(`[data-widget]:has([data-tab-grup="${grup.tab[0].id}"])`);
      const asal = await panel.boundingBox();
      for (const { id } of [...grup.tab].reverse()) {
        await page.locator(`[data-tab-grup="${id}"]`).click();
        expect(await panel.boundingBox()).toEqual(asal);
      }
    }
    expect(await bertumpuk(page)).toEqual([]);
  });

  test('semua grup muat sekaligus, dan Rapikan memisahkan panel yang ditumpuk', async ({
    page,
  }) => {
    for (const grup of DAFTAR_GRUP) await tombolDok(page, grup.label).click();
    await expect(page.locator('[data-widget]')).toHaveCount(DAFTAR_GRUP.length + 1);
    expect(await bertumpuk(page)).toEqual([]);

    await seretBilah(page, 'komputer', -150, 80);
    await seretBilah(page, 'musik', -200, -120);
    const sebelum = await bertumpuk(page);
    expect(sebelum.length).toBeGreaterThan(0);
    await pilihLainnya(page, 'Rapikan panel');
    expect(await bertumpuk(page)).toEqual([]);
    await page.getByRole('button', { name: 'Urungkan' }).click();
    expect(await bertumpuk(page)).toEqual(sebelum);

    await pilihLainnya(page, 'Rapikan panel');
    await page.reload();
    await expect(page.locator('[data-widget]')).toHaveCount(DAFTAR_GRUP.length + 1);
    expect(await bertumpuk(page)).toEqual([]);
  });
});
