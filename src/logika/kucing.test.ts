import { describe, expect, it } from 'vitest';
import { buatAcak } from '@/adegan/acak';
import {
  buatKucing,
  DURASI_LOMPAT,
  DURASI_REAKSI,
  KECEPATAN_KUCING,
  langkahKucing,
  posisiGambar,
  reaksiKucing,
  type DuniaKucing,
  type Kucing,
} from './kucing';

const dunia: DuniaKucing = {
  lantai: { minX: 110, maxX: 380, minY: 222, maxY: 246 },
  meja: { minX: 190, maxX: 206, y: 170 },
  titikNaik: [198, 224],
  kasur: [346, 238],
};

function jalankan(seed: number, detik: number) {
  const acak = buatAcak(seed);
  let k = buatKucing(acak, { x: 240, y: 236 });
  const riwayat: Kucing[] = [k];
  for (let t = 0; t < detik * 20; t++) {
    k = langkahKucing(k, 0.05, acak, dunia);
    riwayat.push(k);
  }
  return riwayat;
}

describe('mesin keadaan kucing', () => {
  it('mulai diam di lantai pada titik awal', () => {
    const k = buatKucing(buatAcak(1), { x: 240, y: 236 });
    expect(k).toMatchObject({ state: 'diam', x: 240, y: 236, lantai: 'lantai' });
    expect(k.sisa).toBeGreaterThanOrEqual(3);
    expect(k.sisa).toBeLessThanOrEqual(6);
  });

  it('deterministik dengan seed tetap', () => {
    const a = jalankan(3, 200).map((k) => `${k.state}:${k.x.toFixed(2)}:${k.y.toFixed(2)}`);
    const b = jalankan(3, 200).map((k) => `${k.state}:${k.x.toFixed(2)}:${k.y.toFixed(2)}`);
    expect(a).toEqual(b);
  });

  it('posisi selalu di zona lantai atau meja, dan semua keadaan tercapai', () => {
    const semua = new Set<string>();
    let pernahMeja = false;
    let pernahKasur = false;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      for (const k of jalankan(seed, 400)) {
        semua.add(k.state);
        if (k.state === 'lompat') continue;
        if (k.lantai === 'lantai') {
          const diKasur = k.x === dunia.kasur[0] && k.y === dunia.kasur[1];
          if (k.state === 'tidur' && diKasur) pernahKasur = true;
          if (k.rencana !== null || diKasur) continue;
          expect(k.x).toBeGreaterThanOrEqual(dunia.lantai.minX);
          expect(k.x).toBeLessThanOrEqual(dunia.lantai.maxX);
          expect(k.y).toBeGreaterThanOrEqual(dunia.lantai.minY);
          expect(k.y).toBeLessThanOrEqual(dunia.lantai.maxY);
        } else {
          pernahMeja = true;
          expect(k.y).toBe(dunia.meja.y);
          expect(k.x).toBeGreaterThanOrEqual(dunia.meja.minX);
          expect(k.x).toBeLessThanOrEqual(dunia.meja.maxX);
        }
      }
    }
    expect(semua).toEqual(new Set(['diam', 'jalan', 'duduk', 'tidur', 'lompat']));
    expect(pernahMeja).toBe(true);
    expect(pernahKasur).toBe(true);
  });

  it('titik tujuan di luar zona lantai (kasur) tetap tercapai', () => {
    const acak = buatAcak(2);
    const luar: DuniaKucing = { ...dunia, kasur: [437, 206] };
    let k: Kucing = {
      ...buatKucing(acak, { x: 300, y: 236 }),
      state: 'jalan',
      target: { x: 437, y: 206 },
      rencana: 'tidurKasur',
    };
    for (let i = 0; i < 400 && k.state === 'jalan'; i++) k = langkahKucing(k, 0.05, acak, luar);
    expect(k).toMatchObject({ state: 'tidur', x: 437, y: 206 });
  });

  it('bergerak paling cepat 18 px/dtk', () => {
    const r = jalankan(4, 200);
    for (let i = 1; i < r.length; i++) {
      if (r[i - 1].state === 'jalan' && r[i].state === 'jalan') {
        const d = Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y);
        expect(d).toBeLessThanOrEqual(KECEPATAN_KUCING * 0.05 + 1e-9);
      }
    }
  });

  it('lompatan berlangsung 0,6 dtk, melengkung ke atas, lalu pindah lantai', () => {
    const acak = buatAcak(9);
    let k: Kucing = {
      ...buatKucing(acak, { x: 198, y: 224 }),
      state: 'jalan',
      target: { x: 198, y: 224 },
      rencana: 'naikMeja',
    };
    k = langkahKucing(k, 0.05, acak, dunia);
    expect(k.state).toBe('lompat');
    k = langkahKucing(k, DURASI_LOMPAT / 2, acak, dunia);
    const tengah = posisiGambar(k);
    expect(tengah.y).toBeLessThan((224 + 170) / 2);
    k = langkahKucing(k, DURASI_LOMPAT, acak, dunia);
    expect(k).toMatchObject({ state: 'diam', lantai: 'meja', y: 170 });
  });

  it('reaksi 1,2 dtk lalu diam; diabaikan saat melompat', () => {
    const acak = buatAcak(7);
    let k = reaksiKucing(buatKucing(acak, { x: 240, y: 236 }));
    expect(k.state).toBe('reaksi');
    let t = 0;
    while (k.state === 'reaksi' && t < 5) {
      k = langkahKucing(k, 0.05, acak, dunia);
      t += 0.05;
    }
    expect(k.state).toBe('diam');
    expect(Math.abs(t - DURASI_REAKSI)).toBeLessThanOrEqual(0.06);
    const lompat: Kucing = {
      ...k,
      state: 'lompat',
      lompat: { dari: { x: 1, y: 1 }, ke: { x: 2, y: 2 }, keLantai: 'meja' },
    };
    expect(reaksiKucing(lompat)).toBe(lompat);
  });
});
