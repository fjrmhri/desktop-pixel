import { describe, expect, it } from 'vitest';
import { GAIN_NADA, LEPAS_DETIK, rencanaNada, SERANG_DETIK } from './audio';

describe('bunyi selesai', () => {
  it('tiga nada kotak sesuai spesifikasi', () => {
    expect(rencanaNada()).toEqual([
      { frekuensi: 1047, mulai: 0, durasi: 0.12 },
      { frekuensi: 1319, mulai: 0.12, durasi: 0.12 },
      { frekuensi: 1568, mulai: 0.24, durasi: 0.24 },
    ]);
  });
  it('gain dan envelope', () => {
    expect(GAIN_NADA).toBe(0.08);
    expect(SERANG_DETIK).toBe(0.005);
    expect(LEPAS_DETIK).toBe(0.06);
  });
});
