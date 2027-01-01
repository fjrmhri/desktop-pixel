import { describe, expect, it } from 'vitest';
import { DAFTAR_GRUP, grupDari, ikutiTempat, samakanTinggi, satukanGrup, tabTampil } from './grup';
import { hitungTataLetakDefault, UKURAN_WIDGET } from './tataLetak';

const dasar = () => hitungTataLetakDefault(1816, 1008, [], 0).widget;

describe('grup panel', () => {
  it('setiap panel selain jam dan catatan ada di tepat satu grup', () => {
    const tab = DAFTAR_GRUP.flatMap((g) => g.tab.map((t) => t.id));
    const panel = Object.keys(UKURAN_WIDGET).filter((id) => id !== 'jam' && id !== 'catatan');
    expect([...tab].sort()).toEqual(panel.sort());
    expect(grupDari('token')?.id).toBe('pantau');
    expect(grupDari('jam')).toBeUndefined();
  });

  it('tab baru memakai tempat dan lebar tab lama, tetapi tingginya sendiri', () => {
    const widget = dasar();
    widget.kalender = { ...widget.kalender, xRel: 0.4, yRel: 0.2, lebar: 480 };
    widget.tugas = { ...widget.tugas, tinggi: 300, sementara: { xRel: 0.9 } };
    const hasil = ikutiTempat(widget, 'tugas', 'kalender');
    expect(hasil).toMatchObject({ xRel: 0.4, yRel: 0.2, lebar: 480, tinggi: 300 });
    expect(hasil.sementara).toBeUndefined();
  });

  it('tempat sementara diteruskan tanpa tinggi dan lebarnya mengikuti batas panel', () => {
    const widget = dasar();
    widget.jurnal = {
      ...widget.jurnal,
      lebar: 560,
      sementara: { xRel: 0.1, yRel: 0.3, lebar: 500, tinggi: 320, diciutkan: true },
    };
    const hasil = ikutiTempat(widget, 'kalender', 'jurnal');
    expect(hasil.lebar).toBe(UKURAN_WIDGET.kalender.maksLebar);
    expect(hasil.sementara).toEqual({ xRel: 0.1, yRel: 0.3, lebar: 480 });
  });

  it('tab Pantau berukuran sama, juga setelah ukurannya diubah', () => {
    const widget = dasar();
    for (const id of ['token', 'github'] as const)
      expect(UKURAN_WIDGET[id]).toEqual(UKURAN_WIDGET.komputer);
    widget.token = {
      ...widget.token,
      lebar: 500,
      tinggi: 600,
      sementara: { xRel: 0.1, yRel: 0.3, lebar: 400, tinggi: 360 },
    };
    const hasil = ikutiTempat(widget, 'komputer', 'token');
    expect(hasil).toMatchObject({ lebar: 500, tinggi: 600 });
    expect(hasil.sementara).toEqual(widget.token.sementara);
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
    expect(hasil.tab).toEqual({ harian: 'tugas', suasana: 'musik' });
  });
});

describe('samakanTinggi', () => {
  it('menyamakan tinggi tab Pantau dan tidak menyentuh panel lain', () => {
    const widget = dasar();
    widget.komputer = { ...widget.komputer, tinggi: 300, terlihat: true, sementara: { xRel: 0.5 } };
    widget.tugas = { ...widget.tugas, tinggi: 250, terlihat: true };
    const hasil = samakanTinggi(widget);
    expect(hasil.komputer).toEqual({ ...dasar().komputer, terlihat: false });
    expect(hasil.komputer.tinggi).toBe(hasil.token.tinggi);
    expect(hasil.tugas).toEqual(widget.tugas);
  });
});
