import type { SpriteGrid } from './format';
import data from './karakter-gambar.json';

export const LEBAR_KARAKTER = 48;
export const TINGGI_KARAKTER = 72;

/** Digambar oleh `npm run aset:sprite` (skrip/sprite/karakter.mjs). */
export const SPRITE_KARAKTER: SpriteGrid = {
  lebar: LEBAR_KARAKTER,
  tinggi: TINGGI_KARAKTER,
  palet: data.palet,
  animasi: data.animasi as unknown as SpriteGrid['animasi'],
};
