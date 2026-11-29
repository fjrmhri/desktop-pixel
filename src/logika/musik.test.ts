import { describe, expect, it } from 'vitest';
import {
  bersihkanJudul,
  formatDurasi,
  indeksBerikut,
  indeksSebelum,
  validasiDaftar,
} from './musik';

describe('bersihkanJudul', () => {
  it.each([
    ['Beat 1 77bpm Sad Synth', 'chill', 1, 'Beat 1 Sad Synth'],
    ['7 - SLEEP - RHODES - 85 BPM', 'jazzy', 1, 'Sleep · Rhodes'],
    ['8 -  SLEEP - PIANO + RHODES - 64 BPM', 'sleepy', 1, 'Sleep · Piano + Rhodes'],
    [
      'all-the-things-you-love-soundroll-main-version-03-155690',
      'jazzy',
      2,
      'All The Things You Love',
    ],
    ['cortado-92elm-main-version-02-02-18300', 'jazzy', 4, 'Cortado'],
    ['coffee-shop-soundroll-loop-a-02-46-8739', 'jazzy', 3, 'Coffee Shop'],
    ['', 'sleepy', 7, 'Sleepy 7'],
    ['5 - SLEEP - AMBIENT PIANO - 140BPM', 'sleepy', 2, 'Sleep · Ambient Piano'],
  ] as const)('%s', (mentah, genre, nomor, harapan) => {
    expect(bersihkanJudul(mentah, genre, nomor)).toBe(harapan);
  });
});

describe('navigasi lagu', () => {
  it('berikut dan sebelum berputar', () => {
    expect(indeksBerikut(2, 3, false, () => 0)).toBe(0);
    expect(indeksBerikut(0, 3, false, () => 0)).toBe(1);
    expect(indeksSebelum(0, 3)).toBe(2);
    expect(indeksBerikut(0, 0, false, () => 0)).toBe(0);
  });
  it('mode acak tidak pernah mengulang lagu yang sama', () => {
    for (const r of [0, 0.3, 0.6, 0.999]) {
      const i = indeksBerikut(4, 10, true, () => r);
      expect(i).not.toBe(4);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(10);
    }
    expect(indeksBerikut(0, 1, true, () => 0.5)).toBe(0);
  });
});

describe('formatDurasi dan validasi', () => {
  it('format mm:ss', () => {
    expect(formatDurasi(0)).toBe('0:00');
    expect(formatDurasi(112.2)).toBe('1:52');
    expect(formatDurasi(NaN)).toBe('0:00');
  });
  it('validasiDaftar menyaring data rusak', () => {
    const d = validasiDaftar({ chill: [{ id: 'a', src: '/a.mp3' }, { x: 1 }], jazzy: 'salah' });
    expect(d.chill).toHaveLength(1);
    expect(d.jazzy).toEqual([]);
    expect(d.sleepy).toEqual([]);
    expect(validasiDaftar(null)).toEqual({ chill: [], jazzy: [], sleepy: [] });
  });
});
