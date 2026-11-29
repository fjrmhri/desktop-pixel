import { describe, expect, it } from 'vitest';
import { buatAcak } from '@/adegan/acak';
import {
  buatKucing,
  DURASI_REAKSI,
  KECEPATAN_KUCING,
  langkahKucing,
  reaksiKucing,
  type Kucing,
} from './kucing';

const batas = { minX: 110, maxX: 360 };

function jalankan(seed: number, detik: number) {
  const acak = buatAcak(seed);
  let k = buatKucing(acak);
  const riwayat: Kucing[] = [k];
  for (let t = 0; t < detik * 20; t++) {
    k = langkahKucing(k, 0.05, acak, batas);
    riwayat.push(k);
  }
  return riwayat;
}

describe('mesin keadaan kucing', () => {
  it('mulai dari x=240 dalam keadaan diam 3-6 dtk', () => {
    const k = buatKucing(buatAcak(1));
    expect(k.state).toBe('diam');
    expect(k.x).toBe(240);
    expect(k.sisa).toBeGreaterThanOrEqual(3);
    expect(k.sisa).toBeLessThanOrEqual(6);
  });

  it('deterministik dengan seed tetap', () => {
    const a = jalankan(3, 120).map((k) => `${k.state}:${k.x.toFixed(2)}`);
    const b = jalankan(3, 120).map((k) => `${k.state}:${k.x.toFixed(2)}`);
    expect(a).toEqual(b);
  });

  it('x selalu dalam batas dan semua state tercapai', () => {
    const semua = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5]) {
      for (const k of jalankan(seed, 300)) {
        expect(k.x).toBeGreaterThanOrEqual(batas.minX);
        expect(k.x).toBeLessThanOrEqual(batas.maxX);
        semua.add(k.state);
      }
    }
    expect(semua).toEqual(new Set(['diam', 'jalan', 'duduk', 'tidur']));
  });

  it('target berjarak minimal 40 px dan bergerak 18 px/dtk', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const r = jalankan(seed, 200);
      for (let i = 1; i < r.length; i++) {
        if (r[i - 1].state === 'diam' && r[i].state === 'jalan') {
          expect(Math.abs((r[i].target ?? 0) - r[i].x)).toBeGreaterThanOrEqual(40);
        }
        if (r[i - 1].state === 'jalan' && r[i].state === 'jalan') {
          expect(Math.abs(r[i].x - r[i - 1].x)).toBeLessThanOrEqual(KECEPATAN_KUCING * 0.05 + 1e-9);
        }
      }
    }
  });

  it('reaksi berlangsung 1,2 dtk lalu kembali diam', () => {
    const acak = buatAcak(7);
    let k = reaksiKucing(buatKucing(acak));
    expect(k.state).toBe('reaksi');
    let t = 0;
    while (k.state === 'reaksi' && t < 5) {
      k = langkahKucing(k, 0.05, acak, batas);
      t += 0.05;
    }
    expect(k.state).toBe('diam');
    expect(t).toBeGreaterThanOrEqual(DURASI_REAKSI - 0.06);
    expect(t).toBeLessThanOrEqual(DURASI_REAKSI + 0.06);
  });
});
