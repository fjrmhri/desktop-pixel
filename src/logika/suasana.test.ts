import { describe, expect, it } from 'vitest';
import { jedaPoisson, parameterSuasana, type MasukanSuasana } from './suasana';

const dasar: MasukanSuasana = {
  aktif: true,
  volume: 0.5,
  kategori: 'cerah',
  intensitas: 'sedang',
  fase: 'siang',
  anginKmh: 10,
};

describe('parameterSuasana', () => {
  it('tanpa hujan: hanya dengung kota dan mobil', () => {
    const p = parameterSuasana(dasar);
    expect(p.hujan).toBe(0);
    expect(p.tetesPerDetik).toBe(0);
    expect(p.talangPerDetik).toBe(0);
    expect(p.dengung).toBeCloseTo(0.05);
    expect(p.basah).toBe(false);
    expect(p.jedaMobil).toEqual([4, 11]);
  });

  it('intensitas hujan menaikkan desis dan ritme rintik', () => {
    const r = parameterSuasana({ ...dasar, kategori: 'hujan', intensitas: 'ringan' });
    const s = parameterSuasana({ ...dasar, kategori: 'hujan', intensitas: 'sedang' });
    const l = parameterSuasana({ ...dasar, kategori: 'hujan', intensitas: 'lebat' });
    expect(r.hujan).toBeLessThan(s.hujan);
    expect(s.hujan).toBeLessThan(l.hujan);
    expect(r.tetesPerDetik).toBeLessThan(s.tetesPerDetik);
    expect(s.tetesPerDetik).toBeLessThan(l.tetesPerDetik);
    expect(l.basah).toBe(true);
  });

  it('badai lebih keras dan mobil lebih jarang; malam lalu lintas lebih sepi', () => {
    const b = parameterSuasana({ ...dasar, kategori: 'badai', intensitas: 'lebat' });
    const l = parameterSuasana({ ...dasar, kategori: 'hujan', intensitas: 'lebat' });
    expect(b.hujan).toBeGreaterThan(l.hujan);
    expect(b.jedaMobil[0]).toBeGreaterThan(l.jedaMobil[0]);
    const m = parameterSuasana({ ...dasar, fase: 'malam' });
    expect(m.dengung).toBeLessThan(parameterSuasana(dasar).dengung);
    expect(m.jedaMobil[0]).toBeGreaterThan(4);
  });

  it('nonaktif atau volume 0 membuat master senyap; angin dibatasi 0..1', () => {
    expect(parameterSuasana({ ...dasar, aktif: false }).master).toBe(0);
    expect(parameterSuasana({ ...dasar, volume: 0 }).master).toBe(0);
    expect(parameterSuasana({ ...dasar, volume: 2 }).master).toBeCloseTo(0.9);
    expect(parameterSuasana({ ...dasar, anginKmh: 80 }).angin).toBe(1);
    expect(parameterSuasana({ ...dasar, anginKmh: -5 }).angin).toBe(0);
  });
});

describe('jedaPoisson', () => {
  it('rata-rata mendekati 1/laju dan tak terhingga bila laju 0', () => {
    let total = 0;
    const n = 2000;
    for (let i = 0; i < n; i++) total += jedaPoisson(10, (i + 0.5) / n);
    expect(total / n).toBeCloseTo(0.1, 2);
    expect(jedaPoisson(0, 0.5)).toBe(Infinity);
  });
});
