import { describe, expect, it } from 'vitest';
import type { DataCuaca } from '@/layanan/openMeteo';
import { bacaDebug } from './debug';
import { gabungkanKeadaan, labelCuacaTampil, type MasukanKeadaan } from './keadaanAdegan';

const sekarang = new Date(2026, 10, 29, 12, 0).getTime();

const data = (kode: number): DataCuaca => ({
  suhu: 27,
  kode,
  isDay: true,
  presipitasi: 0,
  awan: 0,
  anginKmh: 20,
  terbit: new Date(2026, 10, 29, 6, 15).getTime(),
  terbenam: new Date(2026, 10, 29, 18, 22).getTime(),
  diambilPada: sekarang,
  lokasiLabel: 'Pekanbaru',
});

const dasar: MasukanKeadaan = {
  data: null,
  pratinjauFase: null,
  pratinjauCuaca: null,
  debug: bacaDebug(''),
  sekarang,
  latar: 'fuji',
  pose: 'kerja',
  tema: 'otomatis',
  sistemGelap: false,
  redupkanLatar: true,
  kurangiSistem: false,
  kurangiPengaturan: null,
  seedSesi: 99,
};

describe('gabungkanKeadaan', () => {
  it('tema otomatis gelap saat malam atau saat sistem memakai mode gelap', () => {
    const malam = bacaDebug('?debug=1&fase=malam');
    expect(gabungkanKeadaan(dasar)).toMatchObject({ gelap: false, redup: false });
    expect(gabungkanKeadaan({ ...dasar, debug: malam })).toMatchObject({
      gelap: true,
      redup: false,
    });
    expect(gabungkanKeadaan({ ...dasar, sistemGelap: true })).toMatchObject({
      gelap: true,
      redup: true,
    });
  });

  it('pilihan tema dan peredupan mengalahkan mode sistem', () => {
    const sistem = { ...dasar, sistemGelap: true };
    expect(gabungkanKeadaan({ ...sistem, tema: 'terang' })).toMatchObject({
      gelap: false,
      redup: false,
    });
    expect(gabungkanKeadaan({ ...sistem, redupkanLatar: false })).toMatchObject({
      gelap: true,
      redup: false,
    });
    expect(gabungkanKeadaan({ ...dasar, tema: 'gelap' }).gelap).toBe(true);
  });

  it('latar dari pengaturan, dikalahkan debug, dan ekspor ruangan memakai kamar', () => {
    expect(gabungkanKeadaan(dasar).latar).toBe('fuji');
    const debug = bacaDebug('?debug=1&latar=venesia');
    expect(gabungkanKeadaan({ ...dasar, debug }).latar).toBe('venesia');
    const ekspor = bacaDebug('?debug=1&latar=venesia&ekspor=ruangan');
    expect(gabungkanKeadaan({ ...dasar, debug: ekspor }).latar).toBe('kamar');
  });

  it('tanpa data: berawan sedang, fase dari jam perangkat', () => {
    const k = gabungkanKeadaan(dasar);
    expect(k).toMatchObject({
      kategori: 'berawan',
      intensitas: 'sedang',
      kabut: false,
      fase: 'siang',
    });
  });

  it('memakai data nyata (kode 63 -> hujan sedang) dan angin', () => {
    const k = gabungkanKeadaan({ ...dasar, data: data(63) });
    expect(k).toMatchObject({
      kategori: 'hujan',
      intensitas: 'sedang',
      anginKmh: 20,
      fase: 'siang',
    });
  });

  it('kode kabut', () => {
    expect(gabungkanKeadaan({ ...dasar, data: data(45) }).kabut).toBe(true);
  });

  it('pratinjau mengalahkan data nyata', () => {
    const k = gabungkanKeadaan({
      ...dasar,
      data: data(0),
      pratinjauCuaca: 'hujan-lebat',
      pratinjauFase: 'malam',
    });
    expect(k).toMatchObject({ kategori: 'hujan', intensitas: 'lebat', fase: 'malam', anginKmh: 0 });
  });

  it('debug mengalahkan pratinjau dan data nyata', () => {
    const k = gabungkanKeadaan({
      ...dasar,
      data: data(0),
      pratinjauCuaca: 'cerah',
      pratinjauFase: 'pagi',
      debug: bacaDebug(
        '?debug=1&cuaca=badai&fase=sore&intensitas=lebat&pose=istirahat&seed=5&beku=1',
      ),
    });
    expect(k).toMatchObject({
      kategori: 'badai',
      intensitas: 'lebat',
      fase: 'sore',
      pose: 'istirahat',
      seed: 5,
      beku: true,
    });
  });

  it('debug kabut = berawan + kabut', () => {
    const k = gabungkanKeadaan({ ...dasar, debug: bacaDebug('?debug=1&cuaca=kabut') });
    expect(k).toMatchObject({ kategori: 'berawan', kabut: true });
  });

  it('kurangi animasi: pengaturan mengalahkan preferensi sistem', () => {
    expect(gabungkanKeadaan({ ...dasar, kurangiSistem: true }).kurangiAnimasi).toBe(true);
    expect(
      gabungkanKeadaan({ ...dasar, kurangiSistem: true, kurangiPengaturan: false }).kurangiAnimasi,
    ).toBe(false);
  });
});

describe('labelCuacaTampil', () => {
  it('label data nyata', () => {
    expect(labelCuacaTampil(data(63), null)).toEqual({ teks: 'Hujan sedang', pratinjau: false });
  });
  it('label pratinjau', () => {
    expect(
      labelCuacaTampil(data(63), { kategori: 'badai', intensitas: 'sedang', kabut: false }),
    ).toEqual({
      teks: 'Badai petir',
      pratinjau: true,
    });
    expect(
      labelCuacaTampil(null, { kategori: 'berawan', intensitas: 'sedang', kabut: true })?.teks,
    ).toBe('Berkabut');
  });
  it('tanpa data dan tanpa paksa: null', () => {
    expect(labelCuacaTampil(null, null)).toBeNull();
  });
});
