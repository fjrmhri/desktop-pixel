import { Papan, type SpriteGrid } from './format';

function buku(): string[] {
  const p = new Papan(16, 10);
  p.kotak(1, 1, 14, 8, 'm');
  p.kotak(1, 1, 14, 1, 'M');
  p.kotak(1, 1, 2, 8, 'w');
  p.kotak(13, 2, 2, 6, 'c');
  p.kotak(6, 3, 5, 3, 'g');
  p.kotak(7, 4, 3, 1, 'm');
  p.garisLuar('o');
  return p.baris();
}

export const SPRITE_BUKU_JURNAL: SpriteGrid = {
  lebar: 16,
  tinggi: 10,
  palet: { o: '#110F17', m: '#623146', M: '#792D40', w: '#3E204A', c: '#F0CB87', g: '#D0A24E' },
  animasi: { diam: { fps: 1, frame: [buku()] } },
};
