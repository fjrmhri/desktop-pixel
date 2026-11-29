import type { Intensitas, KategoriCuaca } from '@/tipe';

export interface InfoCuaca {
  kategori: KategoriCuaca;
  intensitas: Intensitas;
  kabut: boolean;
  label: string;
}

type Baris = [number[], KategoriCuaca, Intensitas, boolean, string];

const TABEL: Baris[] = [
  [[0], 'cerah', 'ringan', false, 'Cerah'],
  [[1], 'cerah', 'ringan', false, 'Cerah berawan'],
  [[2], 'berawan', 'ringan', false, 'Berawan sebagian'],
  [[3], 'berawan', 'sedang', false, 'Mendung'],
  [[45], 'berawan', 'sedang', true, 'Berkabut'],
  [[48], 'berawan', 'sedang', true, 'Kabut beku'],
  [[51], 'hujan', 'ringan', false, 'Gerimis ringan'],
  [[53], 'hujan', 'ringan', false, 'Gerimis'],
  [[55], 'hujan', 'sedang', false, 'Gerimis lebat'],
  [[56, 57], 'hujan', 'ringan', false, 'Gerimis beku'],
  [[61], 'hujan', 'ringan', false, 'Hujan ringan'],
  [[63], 'hujan', 'sedang', false, 'Hujan sedang'],
  [[65], 'hujan', 'lebat', false, 'Hujan lebat'],
  [[66], 'hujan', 'sedang', false, 'Hujan beku ringan'],
  [[67], 'hujan', 'lebat', false, 'Hujan beku lebat'],
  [[71, 73, 77, 85], 'hujan', 'ringan', false, 'Salju'],
  [[75, 86], 'hujan', 'sedang', false, 'Salju lebat'],
  [[80], 'hujan', 'ringan', false, 'Hujan lokal ringan'],
  [[81], 'hujan', 'sedang', false, 'Hujan lokal'],
  [[82], 'hujan', 'lebat', false, 'Hujan lokal lebat'],
  [[95], 'badai', 'sedang', false, 'Badai petir'],
  [[96], 'badai', 'lebat', false, 'Badai petir & hujan es'],
  [[97], 'badai', 'lebat', false, 'Badai petir kuat'],
  [[99], 'badai', 'lebat', false, 'Badai petir & hujan es lebat'],
];

export const CUACA_TIDAK_DIKETAHUI: InfoCuaca = {
  kategori: 'berawan',
  intensitas: 'sedang',
  kabut: false,
  label: 'Tidak diketahui',
};

export const TABEL_KODE_WMO: Map<number, InfoCuaca> = new Map(
  TABEL.flatMap(([kode, kategori, intensitas, kabut, label]) =>
    kode.map((k): [number, InfoCuaca] => [k, { kategori, intensitas, kabut, label }]),
  ),
);

export function labelPratinjau(
  kategori: KategoriCuaca,
  intensitas: Intensitas,
  kabut: boolean,
): string {
  if (kabut) return 'Berkabut';
  switch (kategori) {
    case 'cerah':
      return 'Cerah';
    case 'berawan':
      return 'Berawan';
    case 'hujan':
      return `Hujan ${intensitas}`;
    case 'badai':
      return 'Badai petir';
  }
}
