import { describe, expect, it } from 'vitest';
import { SPRITE_BUKU_JURNAL } from './bukuJurnal';
import { validasiGrid } from './format';
import { SPRITE_KARAKTER } from './karakter';
import { SPRITE_KUCING } from './kucing';
import { buatSpritePayung, buatSpritePejalanKaki } from './pejalanKaki';
import { MANIFEST } from '../manifest';

describe('validasi grid sprite', () => {
  it('karakter: kerja 4 frame, istirahat 6 frame, anchor per frame', () => {
    expect(validasiGrid(SPRITE_KARAKTER)).toEqual([]);
    expect(SPRITE_KARAKTER.animasi.kerja.frame).toHaveLength(4);
    expect(SPRITE_KARAKTER.animasi.istirahat.frame).toHaveLength(6);
    const anchor = SPRITE_KARAKTER.animasi.istirahat.anchor!;
    expect(anchor.slice(0, 3).every((a) => a.ujungRokok && a.kepala)).toBe(true);
    expect(anchor[3].kepala).toBeDefined();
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
    expect(new Set(kerja.map((f) => f.join('|'))).size).toBe(4);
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
    expect(SPRITE_KUCING.animasi.jalan.frame).toHaveLength(4);
    expect(SPRITE_KUCING.animasi.tidur.fps).toBe(2);
    expect(SPRITE_KUCING.lebar).toBe(MANIFEST.kucing.frameW);
    expect(SPRITE_KUCING.tinggi).toBe(MANIFEST.kucing.frameH);
    for (const [nama, anim] of Object.entries(SPRITE_KUCING.animasi)) {
      if (nama === 'reaksi') continue;
      for (const f of anim.frame) expect(f[f.length - 1]).toMatch(/[^.]/);
    }
  });

  it('pejalan kaki: 3 varian x 4 frame dan payung', () => {
    for (const v of [0, 1, 2] as const) {
      const g = buatSpritePejalanKaki(v, '#283E5D');
      expect(validasiGrid(g)).toEqual([]);
      expect(g.animasi.jalan.frame).toHaveLength(4);
    }
    expect(validasiGrid(buatSpritePayung('#395B70'))).toEqual([]);
  });

  it('buku jurnal valid', () => {
    expect(validasiGrid(SPRITE_BUKU_JURNAL)).toEqual([]);
  });
});
