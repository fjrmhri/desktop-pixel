import { describe, expect, it } from 'vitest';
import { DAFTAR_GRUP, grupDari, ikutiTempat, satukanGrup, tabTampil } from './grup';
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

  it('tempat sementara diteruskan tanpa tinggi, dan lebar mengikuti batas panel', () => {
    const widget = dasar();
    widget.token = {
      ...widget.token,
      lebar: 520,
      sementara: { xRel: 0.1, yRel: 0.3, lebar: 500, tinggi: 320, diciutkan: true },
    };
    const hasil = ikutiTempat(widget, 'komputer', 'token');
    expect(hasil.lebar).toBe(UKURAN_WIDGET.komputer.maksLebar);
    expect(hasil.sementara).toEqual({ xRel: 0.1, yRel: 0.3, lebar: 480 });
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
