import type { KeadaanAdegan } from '@/tipe';
import { NAMA_LATAR } from './latar/daftar';

export const KEADAAN_AWAL: KeadaanAdegan = {
  fase: 'malam',
  kategori: 'berawan',
  intensitas: 'sedang',
  kabut: false,
  anginKmh: 0,
  latar: 'fuji',
  pose: 'kerja',
  gelap: true,
  redup: false,
  kurangiAnimasi: false,
  beku: false,
  seed: 1,
};

export function cuacaSingkat(k: Pick<KeadaanAdegan, 'kategori' | 'intensitas' | 'kabut'>): string {
  if (k.kabut) return 'berkabut';
  switch (k.kategori) {
    case 'cerah':
      return 'cerah';
    case 'berawan':
      return 'berawan';
    case 'hujan':
      return `hujan ${k.intensitas}`;
    case 'badai':
      return 'badai';
  }
}

export function labelAria(k: KeadaanAdegan): string {
  const aktivitas = k.pose === 'kerja' ? 'bekerja' : 'beristirahat';
  return `Adegan pixel art ${NAMA_LATAR[k.latar]}, ${k.fase}, ${cuacaSingkat(k)}; karakter sedang ${aktivitas}`;
}

export function kategoriData(k: Pick<KeadaanAdegan, 'kategori' | 'kabut'>): string {
  return k.kabut ? 'kabut' : k.kategori;
}
