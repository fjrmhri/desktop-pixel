import { describe, expect, it } from 'vitest';
import {
  batasIsi,
  cerminkanPita,
  geser,
  kosong,
  pasangPiksel,
  tempatkan,
  warnai,
} from './olahGrid';

describe('olahGrid', () => {
  it('kosong dan tempatkan dengan pemotongan tepi', () => {
    expect(kosong(3, 2)).toEqual(['...', '...']);
    expect(tempatkan(['ab', 'c.'], 4, 3, 1, 1)).toEqual(['....', '.ab.', '.c..']);
    expect(tempatkan(['ab'], 2, 1, 1, 0)).toEqual(['.a']);
  });

  it('batasIsi', () => {
    expect(batasIsi(['....', '.ab.', '..c.'])).toEqual({ x0: 1, y0: 1, x1: 3, y1: 3 });
  });

  it('geser ke atas menggandakan baris bawah tanpa lubang', () => {
    const g = ['....', '.aa.', '.bb.', '.cc.'];
    expect(geser(g, { x0: 0, y0: 1, x1: 4, y1: 4 }, 0, -1)).toEqual([
      '.aa.',
      '.bb.',
      '.cc.',
      '.cc.',
    ]);
  });

  it('geser ke bawah mengosongkan baris atas dan menimpa baris di bawah wilayah', () => {
    const g = ['.aa.', '.bb.', '.cc.'];
    expect(geser(g, { x0: 0, y0: 0, x1: 4, y1: 2 }, 0, 1)).toEqual(['....', '.aa.', '.bb.']);
  });

  it('geser ke kiri', () => {
    expect(geser(['.ab.'], { x0: 1, y0: 0, x1: 3, y1: 1 }, -1, 0)).toEqual(['abb.']);
  });

  it('warnai dan pasangPiksel', () => {
    expect(warnai(['abc'], { a: 'x', c: 'z' })).toEqual(['xbz']);
    expect(warnai(['aa', 'aa'], { a: 'x' }, { x0: 1, y0: 0, x1: 2, y1: 1 })).toEqual(['ax', 'aa']);
    expect(pasangPiksel(['...'], 1, 0, 'q')).toEqual(['.q.']);
    expect(pasangPiksel(['...'], 9, 0, 'q')).toEqual(['...']);
  });

  it('cerminkanPita membalik isi pita secara horizontal', () => {
    expect(cerminkanPita(['abcd', '.xy.', 'p..q'], 1, 3)).toEqual(['abcd', '.yx.', 'q..p']);
  });
});
