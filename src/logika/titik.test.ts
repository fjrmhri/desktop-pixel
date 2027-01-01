import { describe, expect, it } from 'vitest';
import { jalurTitik, susunTitik, TINGGI_TITIK } from './titik';

describe('angka dari titik', () => {
  it.each([...'0123456789:,'])('%s memenuhi petaknya', (huruf) => {
    const { lebar, nyala, padam } = susunTitik(huruf);
    expect(nyala.length + padam.length).toBe(lebar * TINGGI_TITIK);
    expect(nyala.length).toBeGreaterThan(0);
  });

  it('memberi jarak satu titik antarkarakter dan melewati karakter asing', () => {
    expect(susunTitik('19:49').lebar).toBe(25);
    expect(susunTitik('1a').lebar).toBe(5);
    expect(susunTitik('').lebar).toBe(0);
  });

  it('tiap angka berbeda', () => {
    const pola = [...'0123456789'].map((h) => JSON.stringify(susunTitik(h).nyala));
    expect(new Set(pola).size).toBe(10);
  });

  it('satu lingkaran per titik', () => {
    expect(
      jalurTitik(
        [
          [0, 0],
          [1, 0],
        ],
        0.4,
      ).match(/M/g),
    ).toHaveLength(2);
  });
});
