import { mkdirSync } from 'node:fs';
import { test, tungguSiap } from './bantuan';

test.use({ jenisLatar: 'pixel' });

const FASE = ['pagi', 'siang', 'sore', 'malam'];
const CUACA = ['cerah', 'berawan', 'hujan', 'badai', 'kabut'];
const HASIL = 'tes-e2e/hasil';

test.use({ dataContoh: true });

test('tangkapan adegan dan layout', async ({ page }) => {
  test.setTimeout(300_000);
  mkdirSync(HASIL, { recursive: true });

  for (const fase of FASE) {
    for (const cuaca of CUACA) {
      await page.goto(`/?debug=1&fase=${fase}&cuaca=${cuaca}&widget=0&beku=1&seed=1`);
      await tungguSiap(page);
      await page.screenshot({ path: `${HASIL}/adegan-${fase}-${cuaca}.png` });
    }
  }
  await page.goto('/?debug=1&fase=malam&cuaca=hujan&pose=istirahat&widget=0&beku=1&seed=1');
  await tungguSiap(page);
  await page.screenshot({ path: `${HASIL}/adegan-malam-hujan-istirahat.png` });
  await page.goto('/?debug=1&fase=malam&cuaca=cerah&widget=0&beku=1&seed=1');
  await tungguSiap(page);
  await page.screenshot({ path: `${HASIL}/adegan-malam-cerah-dekorasi.png` });

  const ukuran: [number, number][] = [
    [1920, 1080],
    [1366, 768],
    [800, 1000],
  ];
  for (const [w, h] of ukuran) {
    await page.goto('/?debug=1&widget=0&beku=1');
    await page.evaluate(() => localStorage.clear());
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/?debug=1&cuaca=hujan&fase=malam&beku=1&seed=1');
    await tungguSiap(page);
    await page.screenshot({ path: `${HASIL}/layout-${w}x${h}.png` });
  }
});
