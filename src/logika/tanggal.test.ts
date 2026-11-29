import { describe, expect, it } from 'vitest';
import { tanggalLokal } from './tanggal';

describe('tanggalLokal', () => {
  it('memakai getter lokal dan menambah nol di depan', () => {
    expect(tanggalLokal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(tanggalLokal(new Date(2026, 10, 29, 0, 1))).toBe('2026-11-29');
  });
});
