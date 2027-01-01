import { describe, expect, it } from 'vitest';
import { DAFTAR_GRUP } from './grup';
import {
  bawaKeDepan,
  hitungArea,
  hitungTataLetakDefault,
  JARAK_BAWAH,
  jepit,
  kePiksel,
  LEBAR_DOK,
  nomoriUlangZ,
  TINGGI_CIUT,
  TINGGI_DOK,
  UKURAN_WIDGET,
  type StatusWidget,
} from './tataLetak';

function kotak(id: string, s: StatusWidget, lw: number, lt: number) {
  const { x, y } = kePiksel(s, lw, lt);
  const dasar = id.startsWith('catatan') ? 'catatan' : id;
  const u = UKURAN_WIDGET[dasar as keyof typeof UKURAN_WIDGET];
  const t = s.diciutkan ? TINGGI_CIUT : (s.tinggi ?? u.tinggi);
  return { id, x, y, w: s.lebar, h: t };
}

function tumpangTindih(a: ReturnType<typeof kotak>, b: ReturnType<typeof kotak>) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Tab dalam satu grup berbagi tempat, jadi hanya panel pertamanya yang menentukan tata letak. */
function panelUtama(widget: Record<string, StatusWidget>) {
  const tabLain = DAFTAR_GRUP.flatMap((g) => g.tab.slice(1).map((t): string => t.id));
  return Object.entries(widget).filter(([id]) => !tabLain.includes(id));
}

describe('tata letak default', () => {
  it('hanya jam dan catatan yang tampil sejak awal', () => {
    const { widget } = hitungTataLetakDefault(1920, 1080, ['a']);
    const tampil = Object.keys(widget).filter((id) => widget[id].terlihat);
    expect(tampil.sort()).toEqual(['catatan:a', 'jam']);
    expect(Object.values(widget).every((s) => !s.diciutkan)).toBe(true);
  });

  it('1920x1080: kolom kiri dan kanan', () => {
    const { widget } = hitungTataLetakDefault(1920, 1080);
    const p = (id: string) => kePiksel(widget[id], 1920, 1080);
    expect(p('jam')).toEqual({ x: 32, y: 32 });
    expect(p('kalender')).toEqual({ x: 32, y: 254 });
    expect(p('tugas')).toEqual(p('kalender'));
    expect(p('latar')).toEqual(p('musik'));
    expect(p('pomodoro')).toEqual({ x: 1920 - 32 - 340, y: 32 });
    expect(p('musik').x).toBe(1920 - 32 - 340);
  });

  it.each([
    ['bawah', 1920, 1080, TINGGI_DOK],
    ['kanan', 1920 - LEBAR_DOK, 1032 - JARAK_BAWAH, 0],
  ])('1920x1080, dok %s: tidak ada panel yang bertumpuk', (_dok, lw, lt, dok) => {
    const { widget } = hitungTataLetakDefault(lw, lt, ['a', 'b'], dok);
    const daftar = panelUtama(widget).map(([id, s]) => kotak(id, s, lw, lt));
    const catatan = (k: { id: string }) => k.id.startsWith('catatan');
    daftar.forEach((a, i) =>
      daftar.slice(i + 1).forEach((b) => {
        if (catatan(a) && catatan(b)) return;
        expect(tumpangTindih(a, b), `${a.id} dan ${b.id}`).toBe(false);
      }),
    );
  });

  it.each([
    [1920, 1080],
    [1366, 768],
    [1280, 720],
  ])('%ix%i: semua panel di dalam viewport dan di atas dok', (lw, lt) => {
    const { widget } = hitungTataLetakDefault(lw, lt, ['a', 'b']);
    for (const [id, s] of panelUtama(widget)) {
      const k = kotak(id, s, lw, lt);
      expect(k.x).toBeGreaterThanOrEqual(0);
      expect(k.y).toBeGreaterThanOrEqual(0);
      expect(k.x + k.w).toBeLessThanOrEqual(lw);
      expect(k.y + k.h).toBeLessThanOrEqual(lt - TINGGI_DOK);
    }
  });
});

describe('ukuran', () => {
  it('jam dan pomodoro bisa diubah ukuran dengan batas', () => {
    expect(UKURAN_WIDGET.jam).toMatchObject({ maksLebar: 480, maksTinggi: 260 });
    expect(UKURAN_WIDGET.pomodoro).toMatchObject({ maksLebar: 520, maksTinggi: 600 });
  });
});

describe('jepit', () => {
  it('menjaga widget di viewport dan menyisakan dok', () => {
    expect(jepit(-50, -10, 320, 180, false, 1920, 1080)).toEqual({ x: 0, y: 0 });
    expect(jepit(5000, 5000, 320, 180, false, 1920, 1080)).toEqual({
      x: 1600,
      y: 1080 - TINGGI_DOK - 180,
    });
  });
  it('widget lebih besar dari viewport: bar judul tetap terlihat', () => {
    const r = jepit(0, 900, 320, 640, false, 1280, 400);
    expect(r.y).toBe(400 - TINGGI_DOK - TINGGI_CIUT);
  });
  it('widget diciutkan memakai tinggi bilah', () => {
    expect(jepit(0, 9999, 320, 440, true, 1920, 1080).y).toBe(1080 - TINGGI_DOK - TINGGI_CIUT);
  });
});

describe('z-index', () => {
  const dasar = hitungTataLetakDefault(1920, 1080).widget;

  it('bawaKeDepan menaikkan z', () => {
    const t = bawaKeDepan({ widget: dasar, zTertinggi: 14 }, 'jam');
    expect(t.widget.jam.z).toBe(15);
    expect(t.zTertinggi).toBe(15);
  });

  it('nomori ulang bila melewati 900 dan menjaga urutan', () => {
    const widget = { ...dasar };
    widget.jam = { ...widget.jam, z: 890 };
    widget.kalender = { ...widget.kalender, z: 900 };
    const t = bawaKeDepan({ widget, zTertinggi: 900 }, 'jam');
    expect(t.zTertinggi).toBeLessThanOrEqual(900);
    const zs = Object.values(t.widget).map((s) => s.z);
    expect(Math.min(...zs)).toBeGreaterThanOrEqual(10);
    expect(t.widget.jam.z).toBe(Math.max(...zs));
    expect(t.widget.kalender.z).toBeLessThan(t.widget.jam.z);
  });

  it('nomoriUlangZ mengurutkan sesuai z lama', () => {
    const hasil = nomoriUlangZ({
      a: { ...dasar.jam, z: 500 },
      b: { ...dasar.jam, z: 20 },
    });
    expect(hasil.widget.b.z).toBe(10);
    expect(hasil.widget.a.z).toBe(11);
    expect(hasil.zTertinggi).toBe(12);
  });
});

describe('hitungArea', () => {
  const layar = { height: 1080, availHeight: 1032 };
  const penuh = { lebar: 1920, tinggi: 1080 };
  const browser = { lebar: 1920, tinggi: 940 };

  it('memberi jarak setinggi taskbar saat menutupi seluruh layar', () => {
    expect(hitungArea(penuh, layar, 'bawah', 'otomatis')).toMatchObject({
      atas: 0,
      lebar: 1920,
      tinggi: 1032,
      dok: TINGGI_DOK,
      taskbar: 48,
    });
  });

  it('tanpa jarak di jendela browser biasa dan saat taskbar tersembunyi', () => {
    const tersembunyi = { height: 1080, availHeight: 1080 };
    expect(hitungArea(browser, layar, 'bawah', 'otomatis').taskbar).toBe(0);
    expect(hitungArea(penuh, tersembunyi, 'bawah', 'otomatis').taskbar).toBe(0);
  });

  it('pilihan manual mengalahkan deteksi dan dok atas menggeser panel', () => {
    expect(hitungArea(penuh, layar, 'bawah', '0').taskbar).toBe(0);
    expect(hitungArea(browser, layar, 'atas', '72')).toMatchObject({
      atas: TINGGI_DOK,
      tinggi: 868 - JARAK_BAWAH,
      taskbar: 72,
    });
  });

  it('dok samping mengurangi lebar, dan pindah ke bawah di layar sempit', () => {
    expect(hitungArea(penuh, layar, 'kanan', 'otomatis')).toMatchObject({
      lebar: 1920 - LEBAR_DOK,
      tinggi: 1032 - JARAK_BAWAH,
      dok: 0,
      posisiDok: 'kanan',
    });
    expect(hitungArea({ lebar: 800, tinggi: 900 }, layar, 'kanan', 'otomatis')).toMatchObject({
      lebar: 800,
      dok: TINGGI_DOK,
      posisiDok: 'bawah',
    });
  });
});
