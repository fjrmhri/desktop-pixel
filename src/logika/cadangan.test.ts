import { describe, expect, it } from 'vitest';
import {
  buatCadangan,
  namaFileCadangan,
  uraiFileCadangan,
  validasiCadangan,
  type PenyimpananMirip,
} from './cadangan';

function simpanan(isi: Record<string, string>): PenyimpananMirip {
  const kunci = Object.keys(isi);
  return {
    length: kunci.length,
    key: (i) => kunci[i] ?? null,
    getItem: (k) => isi[k] ?? null,
  };
}

const valid = {
  aplikasi: 'desktop-pixel',
  versiFormat: 1,
  diekspor: '2026-11-29T00:00:00.000Z',
  data: { 'dp:tugas': '{"state":{},"version":1}', 'dp:meta': '{"a":1}' },
};

describe('validasiCadangan', () => {
  it('menerima file valid', () => {
    expect(validasiCadangan(valid)).toEqual({ valid: true, data: valid.data });
  });

  it('menolak aplikasi salah', () => {
    expect(validasiCadangan({ ...valid, aplikasi: 'lain' }).valid).toBe(false);
  });

  it('menolak versi format salah', () => {
    expect(validasiCadangan({ ...valid, versiFormat: 2 }).valid).toBe(false);
  });

  it('menolak kunci asing', () => {
    const r = validasiCadangan({ ...valid, data: { ...valid.data, 'lain:x': '1' } });
    expect(r.valid).toBe(false);
  });

  it('menolak nilai bukan JSON valid atau bukan string', () => {
    expect(validasiCadangan({ ...valid, data: { 'dp:tugas': '{rusak' } }).valid).toBe(false);
    expect(validasiCadangan({ ...valid, data: { 'dp:tugas': 5 } }).valid).toBe(false);
  });

  it('menolak data bukan objek dan masukan bukan objek', () => {
    expect(validasiCadangan({ ...valid, data: [] }).valid).toBe(false);
    expect(validasiCadangan({ ...valid, data: null }).valid).toBe(false);
    expect(validasiCadangan(null).valid).toBe(false);
    expect(validasiCadangan('teks').valid).toBe(false);
  });

  it('uraiFileCadangan menolak teks yang bukan JSON', () => {
    expect(uraiFileCadangan('bukan json').valid).toBe(false);
    expect(uraiFileCadangan(JSON.stringify(valid)).valid).toBe(true);
  });
});

describe('buatCadangan', () => {
  it('mengumpulkan kunci dp:* kecuali data cuaca dan GitHub, dan mengabaikan kunci lain', () => {
    const c = buatCadangan(
      simpanan({
        'dp:tugas': '1',
        'dp:cuaca': '2',
        'dp:github-data': '5',
        'lain:x': '3',
        'dp:jurnal': '4',
      }),
      new Date('2026-11-29T05:00:00Z'),
    );
    expect(c.aplikasi).toBe('desktop-pixel');
    expect(c.versiFormat).toBe(1);
    expect(Object.keys(c.data).sort()).toEqual(['dp:jurnal', 'dp:tugas']);
    expect(c.diekspor).toBe('2026-11-29T05:00:00.000Z');
  });

  it('nama file memakai tanggal lokal', () => {
    expect(namaFileCadangan(new Date(2026, 10, 29, 23, 59))).toBe(
      'desktop-pixel-cadangan-2026-11-29.json',
    );
  });
});
