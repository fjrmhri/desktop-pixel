import { describe, expect, it } from 'vitest';
import {
  DAFTAR_GRUP,
  grupDari,
  ikutiTempat,
  pakaiUkuranBawaan,
  satukanGrup,
  tabTampil,
} from './grup';
import { hitungTataLetakDefault, UKURAN_WIDGET } from './tataLetak';

const dasar = () => hitungTataLetakDefault(1816, 1008, [], 0).widget;

describe('grup panel', () => {
  it('setiap panel selain jam, latar, dan catatan ada di tepat satu grup', () => {
    const tab = DAFTAR_GRUP.flatMap((g) => g.tab.map((t) => t.id));
    const panel = Object.keys(UKURAN_WIDGET).filter(
      (id) => !['jam', 'latar', 'catatan'].includes(id),
    );
    expect([...tab].sort()).toEqual(panel.sort());
    expect(grupDari('token')?.id).toBe('pantau');
    expect(grupDari('jam')).toBeUndefined();
  });

  it('semua tab satu grup berukuran sama', () => {
    for (const { tab } of DAFTAR_GRUP)
      for (const { id } of tab) expect(UKURAN_WIDGET[id]).toEqual(UKURAN_WIDGET[tab[0].id]);
  });

  it('tab baru memakai tempat dan ukuran tab lama', () => {
    const widget = dasar();
    widget.kalender = { ...widget.kalender, xRel: 0.4, yRel: 0.2, lebar: 480, tinggi: 600 };
    widget.tugas = { ...widget.tugas, tinggi: 420, sementara: { xRel: 0.9 } };
    const hasil = ikutiTempat(widget, 'tugas', 'kalender');
    expect(hasil).toMatchObject({ xRel: 0.4, yRel: 0.2, lebar: 480, tinggi: 600 });
    expect(hasil.sementara).toBeUndefined();
  });

  it('tempat sementara diteruskan dengan ukurannya, tetapi tidak dengan ciutnya', () => {
    const widget = dasar();
    const sementara = { xRel: 0.1, yRel: 0.3, lebar: 500, tinggi: 410 };
    widget.jurnal = { ...widget.jurnal, sementara: { ...sementara, diciutkan: true } };
    expect(ikutiTempat(widget, 'kalender', 'jurnal').sementara).toEqual(sementara);
  });
});

describe('satukanGrup', () => {
  it('menyisakan panel yang terakhir disentuh dan tidak mengubah tempat panel lain', () => {
    const widget = dasar();
    widget.kalender = { ...widget.kalender, terlihat: true, z: 40, xRel: 0.3 };
    widget.tugas = { ...widget.tugas, terlihat: true, z: 50, xRel: 0.6 };
    widget.musik = { ...widget.musik, terlihat: true, z: 20 };
    const hasil = satukanGrup({ widget, zTertinggi: 50 });
    expect(tabTampil(hasil.widget, grupDari('tugas')!)).toBe('tugas');
    expect(hasil.widget.kalender).toEqual({ ...widget.kalender, terlihat: false });
    expect(hasil.widget.tugas).toEqual(widget.tugas);
    expect(hasil.widget.jam.terlihat).toBe(true);
    expect(hasil.tab).toEqual({ harian: 'tugas', musik: 'musik' });
  });
});

describe('pakaiUkuranBawaan', () => {
  it('mengembalikan ukuran dan menutup hanya panel yang disebut', () => {
    const widget = dasar();
    const diubah = { lebar: 500, tinggi: 600, terlihat: true, sementara: { xRel: 0.5 } };
    widget.musik = { ...widget.musik, ...diubah };
    widget.komputer = { ...widget.komputer, ...diubah };
    const hasil = pakaiUkuranBawaan(widget, ['musik']);
    expect(hasil.musik).toEqual({ ...dasar().musik, terlihat: false });
    expect(hasil.komputer).toEqual(widget.komputer);
  });
});
