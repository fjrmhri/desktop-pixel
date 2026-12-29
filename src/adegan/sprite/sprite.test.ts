import { describe, expect, it } from 'vitest';
import { SPRITE_BUKU_JURNAL } from './bukuJurnal';
import { validasiGrid } from './format';
import { SPRITE_KARAKTER } from './karakter';
import { SPRITE_KUCING } from './kucing';
import { buatSpritePayung, buatSpritePejalanKaki } from './pejalanKaki';
import { MANIFEST } from '../manifest';

describe('validasi grid sprite', () => {
  it('karakter: kerja dan istirahat 16 frame, anchor per frame', () => {
    expect(validasiGrid(SPRITE_KARAKTER)).toEqual([]);
    expect(SPRITE_KARAKTER.animasi.kerja.frame).toHaveLength(16);
    expect(SPRITE_KARAKTER.animasi.istirahat.frame).toHaveLength(16);
    const anchor = SPRITE_KARAKTER.animasi.istirahat.anchor!;
    expect(anchor.every((a) => a.ujungRokok && a.kepala)).toBe(true);
    expect(anchor.filter((a) => a.hisap)).toHaveLength(3);
    expect(anchor.filter((a) => a.embus)).toHaveLength(1);
    expect(SPRITE_KARAKTER.lebar).toBe(MANIFEST.karakter.frameW);
    expect(SPRITE_KARAKTER.tinggi).toBe(MANIFEST.karakter.frameH);
    for (const a of anchor) {
      const [x, y] = a.ujungRokok;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(48);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(72);
    }
    const kerja = SPRITE_KARAKTER.animasi.kerja.frame;
    expect(new Set(kerja.map((f) => f.join('|'))).size).toBeGreaterThan(10);
  });

  it('kucing: animasi lengkap', () => {
    expect(validasiGrid(SPRITE_KUCING)).toEqual([]);
    expect(Object.keys(SPRITE_KUCING.animasi).sort()).toEqual([
      'diam',
      'duduk',
      'jalan',
      'lompat',
      'reaksi',
      'tidur',
    ]);
    expect(SPRITE_KUCING.animasi.jalan.frame).toHaveLength(8);
    expect(SPRITE_KUCING.animasi.tidur.fps).toBe(2);
    expect(SPRITE_KUCING.lebar).toBe(MANIFEST.kucing.frameW);
    expect(SPRITE_KUCING.tinggi).toBe(MANIFEST.kucing.frameH);
    for (const [nama, anim] of Object.entries(SPRITE_KUCING.animasi)) {
      if (nama === 'reaksi' || nama === 'lompat') continue;
      for (const f of anim.frame) expect(f[f.length - 1]).toMatch(/[^.]/);
    }
  });

  it('pejalan kaki: 5 varian x 4 frame dan payung', () => {
    const w = { dasar: '#283E5D', bayang: '#1A283C', tepi: '#7E9EA9', aksen: '#563C4E' };
    for (const v of [0, 1, 2, 3, 4] as const) {
      const g = buatSpritePejalanKaki(v, w);
      expect(validasiGrid(g)).toEqual([]);
      expect(g.animasi.jalan.frame).toHaveLength(4);
      for (const f of g.animasi.jalan.frame) {
        expect(f[f.length - 1]).toMatch(/[^.]/);
        expect(f.join('')).toMatch(/c/);
      }
    }
    expect(validasiGrid(buatSpritePayung('#395B70', '#283E5D', '#A9BCC4'))).toEqual([]);
  });

  it('buku jurnal valid', () => {
    expect(validasiGrid(SPRITE_BUKU_JURNAL)).toEqual([]);
  });
});
