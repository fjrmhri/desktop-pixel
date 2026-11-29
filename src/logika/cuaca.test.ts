import { describe, expect, it } from 'vitest';
import type { Intensitas, KategoriCuaca } from '@/tipe';
import { petakanKodeCuaca } from './cuaca';

type Baris = [number, KategoriCuaca, Intensitas, boolean, string];

const TABEL: Baris[] = [
  [0, 'cerah', 'ringan', false, 'Cerah'],
  [1, 'cerah', 'ringan', false, 'Cerah berawan'],
  [2, 'berawan', 'ringan', false, 'Berawan sebagian'],
  [3, 'berawan', 'sedang', false, 'Mendung'],
  [45, 'berawan', 'sedang', true, 'Berkabut'],
  [48, 'berawan', 'sedang', true, 'Kabut beku'],
  [51, 'hujan', 'ringan', false, 'Gerimis ringan'],
  [53, 'hujan', 'ringan', false, 'Gerimis'],
  [55, 'hujan', 'sedang', false, 'Gerimis lebat'],
  [56, 'hujan', 'ringan', false, 'Gerimis beku'],
  [57, 'hujan', 'ringan', false, 'Gerimis beku'],
  [61, 'hujan', 'ringan', false, 'Hujan ringan'],
  [63, 'hujan', 'sedang', false, 'Hujan sedang'],
  [65, 'hujan', 'lebat', false, 'Hujan lebat'],
  [66, 'hujan', 'sedang', false, 'Hujan beku ringan'],
  [67, 'hujan', 'lebat', false, 'Hujan beku lebat'],
  [71, 'hujan', 'ringan', false, 'Salju'],
  [73, 'hujan', 'ringan', false, 'Salju'],
  [77, 'hujan', 'ringan', false, 'Salju'],
  [85, 'hujan', 'ringan', false, 'Salju'],
  [75, 'hujan', 'sedang', false, 'Salju lebat'],
  [86, 'hujan', 'sedang', false, 'Salju lebat'],
  [80, 'hujan', 'ringan', false, 'Hujan lokal ringan'],
  [81, 'hujan', 'sedang', false, 'Hujan lokal'],
  [82, 'hujan', 'lebat', false, 'Hujan lokal lebat'],
  [95, 'badai', 'sedang', false, 'Badai petir'],
  [96, 'badai', 'lebat', false, 'Badai petir & hujan es'],
  [97, 'badai', 'lebat', false, 'Badai petir kuat'],
  [99, 'badai', 'lebat', false, 'Badai petir & hujan es lebat'],
];

describe('petakanKodeCuaca', () => {
  it.each(TABEL)('kode %i', (kode, kategori, intensitas, kabut, label) => {
    expect(petakanKodeCuaca(kode)).toEqual({ kategori, intensitas, kabut, label });
  });

  it.each([4, 10, 44, 100, -1])('kode tak dikenal %i -> berawan sedang', (kode) => {
    expect(petakanKodeCuaca(kode)).toEqual({
      kategori: 'berawan',
      intensitas: 'sedang',
      kabut: false,
      label: 'Tidak diketahui',
    });
  });
});
