import { describe, expect, it } from 'vitest';
import {
  bawaKeDepan,
  hitungTataLetakDefault,
  jepit,
  kePiksel,
  nomoriUlangZ,
  UKURAN_WIDGET,
  type StatusWidget,
} from './tataLetak';

function kotak(id: string, s: StatusWidget, lw: number, lt: number) {
  const { x, y } = kePiksel(s, lw, lt);
  const dasar = id.startsWith('catatan') ? 'catatan' : id;
  const u = UKURAN_WIDGET[dasar as keyof typeof UKURAN_WIDGET];
  const t = s.diciutkan ? 32 : (s.tinggi ?? u.tinggi);
  return { id, x, y, w: s.lebar, h: t };
}

function tumpangTindih(a: ReturnType<typeof kotak>, b: ReturnType<typeof kotak>) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

describe('tata letak default', () => {
  it('1920x1080: dua kolom, tanpa overflow', () => {
    const { widget } = hitungTataLetakDefault(1920, 1080);
    const p = (id: string) => kePiksel(widget[id], 1920, 1080);
    expect(p('jam')).toEqual({ x: 16, y: 16 });
    expect(p('kalender')).toEqual({ x: 16, y: 208 });
    expect(p('tugas')).toEqual({ x: 16, y: 660 });
    expect(p('pomodoro')).toEqual({ x: 1920 - 16 - 340, y: 16 });
    expect(p('jurnal')).toEqual({ x: 1920 - 16 - 340, y: 318 });
    expect(widget.tugas.diciutkan).toBe(false);
  });

  it('1366x768: tinggi >= 760 tidak diciutkan, tugas pindah kolom kedua', () => {
    const { widget } = hitungTataLetakDefault(1366, 768);
    expect(widget.tugas.diciutkan).toBe(false);
    expect(widget.jurnal.diciutkan).toBe(false);
    expect(kePiksel(widget.tugas, 1366, 768)).toEqual({ x: 348, y: 16 });
  });

  it('1280x720: tugas pindah ke kolom kedua', () => {
    const { widget } = hitungTataLetakDefault(1280, 720);
    expect(kePiksel(widget.tugas, 1280, 720)).toEqual({ x: 16 + 320 + 12, y: 16 });
    expect(widget.tugas.diciutkan).toBe(true);
  });

  it('overflow: widget lebih tinggi pindah kolom kedua pada viewport 1366x780', () => {
    const { widget } = hitungTataLetakDefault(1366, 780);
    expect(kePiksel(widget.kalender, 1366, 780).x).toBe(16);
    expect(kePiksel(widget.tugas, 1366, 780).x).toBe(348);
  });

  it.each([
    [1920, 1080],
    [1366, 768],
    [1280, 720],
  ])('%ix%i: semua widget di dalam viewport dan tidak bertumpuk', (lw, lt) => {
    const { widget } = hitungTataLetakDefault(lw, lt, ['a', 'b']);
    const daftar = Object.entries(widget).map(([id, s]) => kotak(id, s, lw, lt));
    for (const k of daftar) {
      expect(k.x).toBeGreaterThanOrEqual(0);
      expect(k.y).toBeGreaterThanOrEqual(0);
      expect(k.x + k.w).toBeLessThanOrEqual(lw);
      expect(k.y + k.h).toBeLessThanOrEqual(lt - 60);
    }
    const tanpaCatatan = daftar.filter((k) => !k.id.startsWith('catatan'));
    for (let i = 0; i < tanpaCatatan.length; i++) {
      for (let j = i + 1; j < tanpaCatatan.length; j++) {
        expect(tumpangTindih(tanpaCatatan[i], tanpaCatatan[j])).toBe(false);
      }
    }
    const catatan = daftar.filter((k) => k.id.startsWith('catatan'));
    for (const c of catatan) {
      for (const k of tanpaCatatan) expect(tumpangTindih(c, k)).toBe(false);
    }
  });

  it('catatan contoh memakai rumus min', () => {
    const { widget } = hitungTataLetakDefault(1920, 1080, ['a', 'b']);
    expect(kePiksel(widget['catatan:a'], 1920, 1080)).toEqual({
      x: Math.round(0.62 * 1920),
      y: 24,
    });
    expect(kePiksel(widget['catatan:b'], 1920, 1080)).toEqual({
      x: Math.round(0.62 * 1920) + 30,
      y: 200,
    });
    const kecil = hitungTataLetakDefault(1366, 768, ['a']);
    expect(kePiksel(kecil.widget['catatan:a'], 1366, 768).x).toBe(1366 - 16 - 340 - 12 - 230);
  });
});

describe('widget musik', () => {
  it('1920x1080: di bawah jurnal, tidak diciutkan', () => {
    const { widget } = hitungTataLetakDefault(1920, 1080);
    expect(kePiksel(widget.musik, 1920, 1080)).toEqual({ x: 1920 - 16 - 340, y: 670 });
    expect(widget.musik.diciutkan).toBe(false);
  });
  it('1366x768: tidak muat sehingga diciutkan, tetap di kolom kanan', () => {
    const { widget } = hitungTataLetakDefault(1366, 768);
    expect(widget.musik.diciutkan).toBe(true);
    expect(kePiksel(widget.musik, 1366, 768)).toEqual({ x: 1366 - 16 - 340, y: 670 });
  });
  it('jam dan pomodoro kini bisa diubah ukuran dengan batas', () => {
    expect(UKURAN_WIDGET.jam).toMatchObject({
      dapatDiubahUkuran: true,
      maksLebar: 480,
      maksTinggi: 260,
    });
    expect(UKURAN_WIDGET.pomodoro).toMatchObject({
      dapatDiubahUkuran: true,
      maksLebar: 460,
      maksTinggi: 400,
    });
  });
});

describe('jepit', () => {
  it('menjaga widget di viewport dan menyisakan dok', () => {
    expect(jepit(-50, -10, 320, 180, false, 1920, 1080)).toEqual({ x: 0, y: 0 });
    expect(jepit(5000, 5000, 320, 180, false, 1920, 1080)).toEqual({ x: 1600, y: 1080 - 60 - 180 });
  });
  it('widget lebih besar dari viewport: bar judul tetap terlihat', () => {
    const r = jepit(0, 900, 320, 640, false, 1280, 400);
    expect(r.y).toBe(400 - 60 - 32);
  });
  it('widget diciutkan memakai tinggi 32', () => {
    expect(jepit(0, 9999, 320, 440, true, 1920, 1080).y).toBe(1080 - 60 - 32);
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
