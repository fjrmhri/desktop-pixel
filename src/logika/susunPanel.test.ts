import { describe, expect, it } from 'vitest';
import {
  bertumpuk,
  kotakPanel,
  rapikanPanel,
  statusTampil,
  tempatSaatDibuka,
  type Area,
} from './susunPanel';
import { tetapTerlihat } from './widgetTetap';
import { hitungTataLetakDefault, JARAK_BAWAH, LEBAR_DOK, type StatusWidget } from './tataLetak';

type Widget = Record<string, StatusWidget>;

const area = (lebar: number, tinggi: number, taskbar = 48): Area => ({
  lebar: lebar - LEBAR_DOK,
  tinggi: tinggi - taskbar - JARAK_BAWAH,
  dok: 0,
});
/** Layar 1920x1200 dengan skala Windows 150%. */
const LAPTOP = area(1280, 800);

const semua = (a: Area, catatan: string[] = []): Widget =>
  hitungTataLetakDefault(a.lebar, a.tinggi, catatan, a.dok).widget;

function pasanganBertumpuk(widget: Widget, a: Area) {
  const kotak = Object.entries(widget)
    .filter(([, s]) => s.terlihat)
    .map(([id, s]) => ({ id, ...kotakPanel(id, s, a) }));
  return kotak.flatMap((x, i) =>
    kotak
      .slice(i + 1)
      .filter((y) => bertumpuk(x, y))
      .map((y) => `${x.id}-${y.id}`),
  );
}

function buka(widget: Widget, id: string, a: Area): Widget {
  const sementara = tempatSaatDibuka(widget, id, a);
  return { ...widget, [id]: { ...widget[id], terlihat: true, sementara } };
}

const terbukaSemua = (widget: Widget): Widget =>
  Object.fromEntries(Object.entries(widget).map(([id, s]) => [id, { ...s, terlihat: true }]));

const pasang = (widget: Widget, tempat: NonNullable<ReturnType<typeof rapikanPanel>>): Widget =>
  Object.fromEntries(
    Object.entries(widget).map(([id, s]) => [id, { ...s, sementara: tempat[id] }]),
  );

describe('tempat saat panel dibuka', () => {
  it('memakai tempat tersimpan selama masih kosong', () => {
    expect(tempatSaatDibuka(semua(LAPTOP), 'pomodoro', LAPTOP)).toBeUndefined();
  });

  it('layar laptop: panel keempat membuat panel lain dirapikan tanpa ada yang diciutkan', () => {
    let widget = semua(LAPTOP);
    for (const id of ['kalender', 'pomodoro', 'musik']) widget = buka(widget, id, LAPTOP);
    expect(pasanganBertumpuk(widget, LAPTOP)).toEqual([]);
    const tempat = rapikanPanel(buka(widget, 'komputer', LAPTOP), LAPTOP)!;
    expect(Object.values(tempat).some((s) => s.diciutkan)).toBe(false);
    widget = pasang(buka(widget, 'komputer', LAPTOP), tempat);
    expect(pasanganBertumpuk(widget, LAPTOP)).toEqual([]);
  });

  it('tidak mengubah tempat tersimpan maupun panel lain', () => {
    const awal = semua(LAPTOP);
    awal.token = { ...awal.jam, z: 50, terlihat: false };
    const akhir = buka(awal, 'token', LAPTOP);
    expect(akhir.token.sementara).toBeDefined();
    expect({ ...akhir.token, sementara: undefined, terlihat: false }).toEqual({
      ...awal.token,
      sementara: undefined,
    });
    expect(akhir.jam).toEqual(awal.jam);
  });

  it('kembali ke tempat tersimpan bila tidak ada ruang kosong', () => {
    const awal = semua(LAPTOP);
    awal.kalender = { ...awal.kalender, terlihat: true, lebar: LAPTOP.lebar, tinggi: 700 };
    expect(tempatSaatDibuka(awal, 'tugas', LAPTOP)).toBeUndefined();
  });
});

describe('rapikan panel', () => {
  it.each([
    [1280, 800],
    [1280, 720],
    [1366, 768],
    [1536, 864],
    [1920, 1080],
  ])('%ix%i: semua panel dan dua catatan terbuka tanpa bertumpuk', (lebar, tinggi) => {
    const a = area(lebar, tinggi);
    const widget = terbukaSemua(semua(a, ['a', 'b']));
    const hasil = pasang(widget, rapikanPanel(widget, a)!);
    expect(pasanganBertumpuk(hasil, a)).toEqual([]);
    for (const [id, s] of Object.entries(hasil)) {
      const k = kotakPanel(id, s, a);
      expect(k.x + k.lebar, id).toBeLessThanOrEqual(a.lebar);
      expect(k.y + k.tinggi, id).toBeLessThanOrEqual(a.tinggi - a.dok);
    }
  });

  it('menciutkan panel yang paling lama tidak disentuh lebih dulu', () => {
    const widget = terbukaSemua(semua(LAPTOP));
    widget.kalender = { ...widget.kalender, z: 99 };
    const hasil = pasang(widget, rapikanPanel(widget, LAPTOP)!);
    const ciut = Object.keys(hasil).filter((id) => statusTampil(hasil[id]).diciutkan);
    expect(ciut).toContain('tugas');
    expect(ciut).not.toContain('kalender');
    expect(ciut).not.toContain('jam');
  });

  it('panel yang sudah rapi tidak dipindah', () => {
    const a = area(1920, 1080);
    const widget = semua(a);
    for (const id of ['kalender', 'pomodoro']) widget[id].terlihat = true;
    const hasil = pasang(widget, rapikanPanel(widget, a)!);
    for (const id of ['jam', 'kalender', 'pomodoro'])
      expect(kotakPanel(id, hasil[id], a)).toEqual(kotakPanel(id, widget[id], a));
  });

  it('null bila layar terlalu kecil', () => {
    const kecil = { lebar: 500, tinggi: 300, dok: 0 };
    expect(rapikanPanel(terbukaSemua(semua(kecil)), kecil)).toBeNull();
  });
});

describe('panel Pantau dan widget tetap', () => {
  const pilihan = { kontribusi: true, token: true, hariIni: true, komputer: false };
  const tetap = (widget: Widget, a: Area) =>
    tetapTerlihat(pilihan, widget, { ...a, posisiDok: 'kanan' });

  it.each([
    [1280, 800],
    [1366, 768],
    [1920, 1080],
  ])('%ix%i: tidak menutupi widget saat dibuka maupun dirapikan', (lebar, tinggi) => {
    const a = area(lebar, tinggi);
    const widget = semua(a);
    const hindari = tetap(widget, a);
    expect(hindari).toHaveLength(3);
    const sementara = tempatSaatDibuka(widget, 'token', a, hindari);
    const dibuka = { ...widget, token: { ...widget.token, terlihat: true, sementara } };
    expect(tetap(dibuka, a)).toHaveLength(3);
    expect(pasanganBertumpuk(dibuka, a)).toEqual([]);
    const rapi = pasang(dibuka, rapikanPanel(dibuka, a, { id: 'token', hindari })!);
    expect(tetap(rapi, a)).toHaveLength(3);
  });

  it('mengorbankan widget bila layar tidak cukup, bukan menumpuk panel', () => {
    const a = area(1000, 600);
    const widget = semua(a);
    const sementara = tempatSaatDibuka(widget, 'token', a, tetap(widget, a));
    const dibuka = { ...widget, token: { ...widget.token, terlihat: true, sementara } };
    expect(pasanganBertumpuk(dibuka, a)).toEqual([]);
  });
});
