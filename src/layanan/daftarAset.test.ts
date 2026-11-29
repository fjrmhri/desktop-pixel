import { describe, expect, it } from 'vitest';
import { berkasSampul } from './daftarAset';

describe('berkasSampul', () => {
  const daftar = ['jazzy-1.png', 'chill-2.png', 'chill-1.png', 'sleepy-1.png'];

  it('bergantian antarvarian sesuai nomor lagu', () => {
    expect(berkasSampul(daftar, 'chill', 1)).toBe('/aset/sampul/chill-1.png');
    expect(berkasSampul(daftar, 'chill', 2)).toBe('/aset/sampul/chill-2.png');
    expect(berkasSampul(daftar, 'chill', 3)).toBe('/aset/sampul/chill-1.png');
    expect(berkasSampul(daftar, 'sleepy', 8)).toBe('/aset/sampul/sleepy-1.png');
  });

  it('null bila genre tidak punya berkas', () => {
    expect(berkasSampul(daftar, 'lain', 1)).toBeNull();
    expect(berkasSampul([], 'chill', 1)).toBeNull();
  });
});
