import type { SpriteGrid } from './format';
import data from './kucing-gambar.json';

export const LEBAR_KUCING = 36;
export const TINGGI_KUCING = 26;

/** Digambar oleh `npm run aset:sprite` (skrip/sprite/kucing.mjs). */
export const SPRITE_KUCING: SpriteGrid = {
  lebar: LEBAR_KUCING,
  tinggi: TINGGI_KUCING,
  palet: data.palet,
  animasi: data.animasi,
};
