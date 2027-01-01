import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { bukaPanel, bukaPengaturan, expect, test, tungguSiap } from './bantuan';

const PANEL = '[data-widget="statistik"]';

test('statistik: jeda, sesi tuntas, dan tugas tercatat serta bertahan setelah reload', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-12-29T10:00:00+07:00') });
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'statistik');
  await bukaPanel(page, 'tugas');
  const panel = page.locator(PANEL);
  const fokus = page.locator('[data-widget="pomodoro"]');
  await expect(panel.getByText('Selesaikan satu sesi fokus')).toBeVisible();

  await bukaPanel(page, 'pomodoro');
  await fokus.getByRole('button', { name: 'Mulai' }).click();
  await page.clock.fastForward('10:01');
  await bukaPanel(page, 'statistik');
  await expect(panel.getByText('10 mnt · 0 sesi · 0 tugas')).toBeVisible();
  await bukaPanel(page, 'pomodoro');
  await fokus.getByRole('button', { name: 'Jeda' }).click();
  await page.clock.fastForward('05:00');
  await bukaPanel(page, 'statistik');
  await expect(panel.getByText('10 mnt · 0 sesi · 0 tugas')).toBeVisible();
  await bukaPanel(page, 'pomodoro');
  await fokus.getByRole('button', { name: 'Mulai' }).click();
  await page.clock.fastForward('15:05');
  await bukaPanel(page, 'statistik');
  await expect(panel.getByText('25 mnt · 1 sesi · 0 tugas')).toBeVisible();

  const kolom = page.getByPlaceholder('Tulis tugas, lalu Enter');
  await kolom.fill('Tes statistik');
  await kolom.press('Enter');
  const centang = page.getByRole('checkbox', { name: 'Selesai: Tes statistik' });
  await centang.click();
  await expect(panel.getByText('25 mnt · 1 sesi · 1 tugas')).toBeVisible();
  await centang.click();
  await expect(panel.getByText('25 mnt · 1 sesi · 0 tugas')).toBeVisible();
  await centang.click();
  await page.getByRole('button', { name: 'Hapus yang selesai' }).click();
  await expect(panel.getByText('25 mnt · 1 sesi · 1 tugas')).toBeVisible();

  await page.reload();
  await tungguSiap(page);
  await expect(panel.getByText('25 mnt · 1 sesi · 1 tugas')).toBeVisible();
});

test('statistik: data versi lama tetap utuh dan ikut cadangan', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-29T10:00:00+07:00'));
  await page.addInitScript(() => {
    if (localStorage.getItem('dp:tugas')) return;
    const lama = [{ id: 'a', teks: 'Tugas lama', selesai: true, dibuat: 1 }];
    localStorage.setItem(
      'dp:tugas',
      JSON.stringify({ state: { daftar: lama, filter: 'semua' }, version: 1 }),
    );
    const s = { xRel: 0.4, yRel: 0.3, lebar: 340, tinggi: 340, terlihat: true, diciutkan: false };
    localStorage.setItem(
      'dp:tata-letak',
      JSON.stringify({ state: { widget: { tugas: { ...s, z: 11 } }, zTertinggi: 11 }, version: 2 }),
    );
    const h = { fokusMs: 3_000_000, sesi: 2, tugas: 1 };
    localStorage.setItem(
      'dp:statistik',
      JSON.stringify({ state: { hari: { '2026-12-27': h, '2026-12-28': h } }, version: 1 }),
    );
  });
  await page.goto('/');
  await tungguSiap(page);
  await bukaPanel(page, 'tugas');
  const tugas = page.locator('[data-widget="tugas"]');
  expect(Math.round((await tugas.boundingBox())!.x)).toBe(Math.round(0.4 * (1920 - 104)));
  const panel = page.locator(PANEL);
  await expect(panel).toHaveCount(0);
  await bukaPanel(page, 'statistik');
  await expect(panel.getByText('Terpanjang 2 hari')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Selesai: Tugas lama' }).click();
  await expect(panel.getByText('0 mnt · 0 sesi · 0 tugas')).toBeVisible();

  await panel.getByRole('group').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(panel.getByText('50 mnt · 2 sesi · 1 tugas')).toBeVisible();

  const dialog = await bukaPengaturan(page, 'Data');
  const unduhan = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Ekspor cadangan' }).click();
  const jalur = path.join(mkdtempSync(path.join(tmpdir(), 'dp-statistik-')), 'cadangan.json');
  await (await unduhan).saveAs(jalur);
  await page.evaluate(() => localStorage.removeItem('dp:statistik'));
  await dialog.getByLabel('Berkas cadangan').setInputFiles(jalur);
  await Promise.all([
    page.waitForEvent('load'),
    page
      .getByRole('dialog', { name: 'IMPOR CADANGAN' })
      .getByRole('button', { name: 'Lanjutkan' })
      .click(),
  ]);
  await tungguSiap(page);
  await expect(page.locator(PANEL).getByText('Terpanjang 2 hari')).toBeVisible();
});
