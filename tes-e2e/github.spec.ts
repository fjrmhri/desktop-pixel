import { bukaPanel, expect, test } from './bantuan';

test('panel GitHub menampilkan CI, commit, PR, dan issue', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'github');
  const panel = page.locator('[data-widget="github"]');
  await expect(panel).toContainText('CI lulus (2 pemeriksaan)');
  await expect(panel.getByRole('listitem')).toHaveCount(3);
  await expect(panel.getByRole('link', { name: /rombak UI\/UX/ })).toHaveAttribute(
    'href',
    'https://github.com/fjrmhri/desktop-pixel/commit/9af0ff412',
  );
  await panel.getByRole('tab', { name: 'PR 2' }).click();
  await expect(panel).toContainText('#6 · draf');
  await panel.getByRole('tab', { name: 'Issue 1' }).click();
  await expect(panel).toContainText('Uji di Lively');
});

test('pilihan repo tersimpan dan data segar tidak diminta ulang setelah reload', async ({
  page,
}) => {
  const permintaan: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith('https://api.github.com')) permintaan.push(r.url());
  });
  await page.goto('/');
  await page.waitForTimeout(500);
  expect(permintaan).toEqual([]);
  await bukaPanel(page, 'github');
  const panel = page.locator('[data-widget="github"]');
  await expect(panel).toContainText('rombak UI/UX');
  await panel.getByLabel('Repo GitHub').selectOption('repo-lain');
  await expect(panel).toContainText('commit repo lain');
  expect(permintaan).toHaveLength(9);
  await page.reload();
  await expect(panel).toContainText('commit repo lain');
  await page.waitForTimeout(500);
  expect(permintaan).toHaveLength(9);
});

test('ganti akun memilih repo yang terakhir diperbarui', async ({ page }) => {
  await page.goto('/');
  await bukaPanel(page, 'github');
  const panel = page.locator('[data-widget="github"]');
  await expect(panel).toContainText('rombak UI/UX');
  await panel.getByRole('button', { name: /Ganti akun/ }).click();
  await panel.getByLabel('Akun atau organisasi GitHub').fill('orang-lain');
  const minta = page.waitForRequest('**/repos/orang-lain/desktop-pixel/commits?**');
  await panel.getByRole('button', { name: 'Simpan' }).click();
  await minta;
  await expect(panel).toContainText('CI lulus');
});

test('batas permintaan ditampilkan dan tidak dicoba lagi sebelum waktunya', async ({ page }) => {
  let jumlah = 0;
  await page.route('https://api.github.com/**', (route) => {
    jumlah++;
    return route.fulfill({
      status: 403,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-expose-headers': 'X-RateLimit-Remaining, X-RateLimit-Reset',
        'x-ratelimit-remaining': '0',
        'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1800),
      },
      json: {},
    });
  });
  await page.goto('/');
  await bukaPanel(page, 'github');
  const panel = page.locator('[data-widget="github"]');
  await expect(panel).toContainText('Batas permintaan GitHub habis');
  await panel.getByRole('button', { name: 'Perbarui data GitHub' }).click();
  await expect(panel).toContainText('Batas permintaan GitHub habis');
  expect(jumlah).toBe(1);
});
