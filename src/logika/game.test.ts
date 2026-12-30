import { describe, expect, it } from 'vitest';
import { pesanGame } from './game';

describe('pesanGame', () => {
  it('menjelaskan jawaban program lokal', () => {
    expect(pesanGame(200, { game: 'dibuka' })).toContain('dibuka');
    expect(pesanGame(200, { game: 'sudah-terbuka' })).toContain('masih terbuka');
    expect(pesanGame(409, { game: 'belum-diatur' })).toContain('belum diatur');
  });

  it('meminta pembaruan bila program lama menolak POST', () => {
    expect(pesanGame(405, { galat: 'hanya GET' })).toContain('Perbarui');
  });

  it('menganggap jawaban asing sebagai kegagalan', () => {
    const gagal = pesanGame(500, { game: 'gagal' });
    expect(pesanGame(200, null)).toBe(gagal);
    expect(pesanGame(200, { game: 'toString' })).toBe(gagal);
  });
});
