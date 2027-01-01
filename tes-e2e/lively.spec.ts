import type { Locator, Page } from '@playwright/test';
import { bukaPanel, bukaPengaturan, expect, test } from './bantuan';

// Lively hanya mengirim gerak, tekan, dan lepas tombol kiri ke jendela halaman: tanpa roda tetikus,
// dengan `buttons` yang tidak bisa diandalkan, dan tidak ke jendela popup milik browser.
test.use({ viewport: { width: 1280, height: 800 } });

async function tetikus(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const kirim = (type: 'mouseMoved' | 'mousePressed' | 'mouseReleased', x: number, y: number) =>
    cdp.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: type === 'mouseMoved' ? 'none' : 'left',
      buttons: type === 'mousePressed' ? 1 : 0,
      clickCount: type === 'mouseMoved' ? 0 : 1,
    });
  const tengah = async (l: Locator) => {
    const b = (await l.boundingBox())!;
    return [b.x + b.width / 2, b.y + b.height / 2] as const;
  };
  const seret = async (x: number, y: number, dy: number) => {
    await kirim('mouseMoved', x, y);
    await kirim('mousePressed', x, y);
    for (const n of [0.3, 0.6, 1]) await kirim('mouseMoved', x, y + dy * n);
    await kirim('mouseReleased', x, y + dy);
  };
  const klik = async (l: Locator) => {
    const [x, y] = await tengah(l);
    await seret(x, y, 0);
  };
  return { klik, seret, tengah };
}

const isiTugas = (jumlah: number) => {
  const daftar = Array.from({ length: jumlah }, (_, i) => ({
    id: `t${i}`,
    teks: `Tugas nomor ${i + 1}`,
    selesai: false,
    dibuat: i,
  }));
  localStorage.setItem(
    'dp:tugas',
    JSON.stringify({ state: { daftar, filter: 'semua' }, version: 1 }),
  );
};

test('semua menu pilihan di Pengaturan bisa dipilih', async ({ page }) => {
  await page.goto('/');
  const dialog = await bukaPengaturan(page);
  const { klik } = await tetikus(page);
  await expect(page.locator('select')).toHaveCount(0);
  let diuji = 0;
  for (const halaman of ['Tampilan', 'Fokus', 'Cuaca', 'Data']) {
    await klik(dialog.getByRole('tab', { name: halaman, exact: true }));
    for (const pemicu of await dialog.getByRole('combobox').all()) {
      if (!(await pemicu.isVisible())) continue;
      await pemicu.scrollIntoViewIfNeeded();
      const label = (await pemicu.getAttribute('aria-label'))!;
      await klik(pemicu);
      const butir = page.getByRole('listbox', { name: label }).getByRole('option');
      const baru = butir.and(page.locator('[aria-selected="false"]')).first();
      const nama = (await baru.textContent())!;
      await klik(baru);
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(dialog.getByRole('combobox', { name: label })).toHaveText(nama);
      diuji++;
    }
  }
  expect(diuji).toBeGreaterThan(2);
});

test('daftar tugas yang panjang di panel Fokus bisa digulir lalu dipilih', async ({ page }) => {
  await page.addInitScript(isiTugas, 20);
  await page.goto('/');
  await bukaPanel(page, 'pomodoro');
  const { klik, seret, tengah } = await tetikus(page);
  const pemicu = page.getByRole('combobox', { name: 'Pilih tugas fokus' });
  await klik(pemicu);
  const daftar = page.getByRole('listbox');
  const [x, y] = await tengah(daftar.getByRole('option').nth(5));
  await seret(x, y, -150);
  // Melepas seretan di atas sebuah butir bukan memilihnya.
  await expect(daftar).toBeVisible();
  const butir = daftar.getByRole('option', { name: 'Tugas nomor 9', exact: true });
  await expect(butir).toBeInViewport({ ratio: 1 });
  await klik(butir);
  await expect(pemicu).toHaveText('Tugas nomor 9');
});

test('isi panel digulir dengan menyeret isi dan bilahnya tanpa menekan tombol', async ({
  page,
}) => {
  await page.addInitScript(isiTugas, 30);
  await page.goto('/');
  await bukaPanel(page, 'tugas');
  const panel = page.locator('[data-widget="tugas"]');
  const area = panel.locator('[data-gulir]');
  const posisi = () => area.evaluate((el) => el.scrollTop);
  const { klik, seret, tengah } = await tetikus(page);

  const centang = panel.getByRole('checkbox', { name: 'Selesai: Tugas nomor 6', exact: true });
  await seret(...(await tengah(centang)), -100);
  await expect.poll(posisi).toBe(100);
  await expect(centang).not.toBeChecked();
  await klik(centang);
  await expect(centang).toBeChecked();

  const bilah = (await panel.locator('[data-bilah-gulir]').boundingBox())!;
  const maks = await area.evaluate((el) => el.scrollHeight - el.clientHeight);
  await seret(bilah.x + 7, bilah.y + bilah.height - 2, 0);
  await expect.poll(posisi).toBe(maks);
  await seret(bilah.x + 7, bilah.y + bilah.height - 10, -bilah.height);
  await expect.poll(posisi).toBe(0);

  // Roda tetikus tetap berfungsi di browser biasa.
  await page.mouse.move(bilah.x - 60, bilah.y + 100);
  await page.mouse.wheel(0, 120);
  await expect.poll(posisi).toBeGreaterThan(0);
});

test('menu pilihan bisa dipakai dengan papan ketik', async ({ page }) => {
  await page.goto('/');
  const dialog = await bukaPengaturan(page, 'Tampilan');
  const pemicu = dialog.getByRole('combobox', { name: 'Posisi dok' });
  await pemicu.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('b');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(pemicu).toHaveText('Samping kanan');
  await page.keyboard.press('Enter');
  await page.keyboard.press('b');
  await page.keyboard.press('Enter');
  await expect(pemicu).toHaveText('Bawah');
  await expect(pemicu).toBeFocused();
});
