import { describe, expect, it } from 'vitest';
import { hitungFaseWaktu } from './waktu';

const t = (j: number, m: number, hari = 29) => new Date(2026, 10, hari, j, m).getTime();
const terbit = t(6, 15);
const terbenam = t(18, 22);

describe('hitungFaseWaktu dengan data matahari', () => {
  it.each([
    [5, 44, 'malam'],
    [5, 45, 'pagi'],
    [9, 14, 'pagi'],
    [9, 15, 'siang'],
    [16, 51, 'siang'],
    [16, 52, 'sore'],
    [18, 51, 'sore'],
    [18, 52, 'malam'],
    [23, 30, 'malam'],
    [0, 10, 'malam'],
  ])('%i:%i -> %s', (j, m, harapan) => {
    expect(hitungFaseWaktu(t(j, m), terbit, terbenam)).toBe(harapan);
  });

  it('tetap benar bila data matahari berasal dari hari lain', () => {
    expect(hitungFaseWaktu(t(12, 0, 30), terbit, terbenam)).toBe('siang');
    expect(hitungFaseWaktu(t(7, 0, 28), terbit, terbenam)).toBe('pagi');
  });
});

describe('hitungFaseWaktu fallback jam perangkat', () => {
  it.each([
    [5, 29, 'malam'],
    [5, 30, 'pagi'],
    [8, 59, 'pagi'],
    [9, 0, 'siang'],
    [16, 29, 'siang'],
    [16, 30, 'sore'],
    [18, 44, 'sore'],
    [18, 45, 'malam'],
  ])('%i:%i -> %s', (j, m, harapan) => {
    expect(hitungFaseWaktu(t(j, m))).toBe(harapan);
  });
});
