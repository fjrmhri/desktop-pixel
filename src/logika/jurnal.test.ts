import { describe, expect, it } from 'vitest';
import {
  cuplikan,
  hitungKata,
  MAKS_JURNAL,
  riwayat,
  terapkanPerubahan,
  type DataJurnal,
} from './jurnal';

describe('jurnal', () => {
  it('hitung kata', () => {
    expect(hitungKata('')).toBe(0);
    expect(hitungKata('  halo   dunia \n baru ')).toBe(3);
  });

  it('cuplikan 40 karakter diakhiri … bila terpotong', () => {
    expect(cuplikan('pendek')).toBe('pendek');
    const panjang = 'a'.repeat(50);
    expect(cuplikan(panjang)).toBe(`${'a'.repeat(40)}…`);
    expect(cuplikan('a'.repeat(40))).toBe('a'.repeat(40));
    expect(cuplikan('baris satu\n\nbaris dua')).toBe('baris satu baris dua');
  });

  it('entri dibuat, diperbarui, dan dihapus bila kosong tanpa suasana', () => {
    let d: DataJurnal = {};
    d = terapkanPerubahan(d, '2026-11-29', { teks: 'halo' }, 10);
    expect(d['2026-11-29']).toEqual({ teks: 'halo', suasana: null, diubah: 10 });
    d = terapkanPerubahan(d, '2026-11-29', { suasana: 'senang' }, 20);
    expect(d['2026-11-29']).toEqual({ teks: 'halo', suasana: 'senang', diubah: 20 });
    d = terapkanPerubahan(d, '2026-11-29', { teks: '' }, 30);
    expect(d['2026-11-29']).toEqual({ teks: '', suasana: 'senang', diubah: 30 });
    d = terapkanPerubahan(d, '2026-11-29', { suasana: null }, 40);
    expect(d['2026-11-29']).toBeUndefined();
  });

  it('suasana saja tanpa teks tetap tersimpan', () => {
    const d = terapkanPerubahan({}, '2026-11-29', { suasana: 'lelah' }, 1);
    expect(d['2026-11-29']).toEqual({ teks: '', suasana: 'lelah', diubah: 1 });
  });

  it('teks dipotong pada batas maksimum', () => {
    const d = terapkanPerubahan({}, 'x', { teks: 'b'.repeat(MAKS_JURNAL + 10) }, 1);
    expect(d.x.teks).toHaveLength(MAKS_JURNAL);
  });

  it('riwayat: 14 terakhir, terbaru di atas', () => {
    const d: DataJurnal = {};
    for (let i = 1; i <= 20; i++) {
      d[`2026-11-${String(i).padStart(2, '0')}`] = { teks: `t${i}`, suasana: null, diubah: i };
    }
    const r = riwayat(d);
    expect(r).toHaveLength(14);
    expect(r[0].tanggal).toBe('2026-11-20');
    expect(r[13].tanggal).toBe('2026-11-07');
    expect(riwayat({})).toEqual([]);
  });
});
