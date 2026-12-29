import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DAFTAR_LATAR,
  KONFIG_LATAR,
  latarBerikutnya,
  latarSah,
  NAMA_LATAR,
} from '@/adegan/latar/daftar';
import { waktunyaGanti } from './gantiLatar';

const MENIT = 60_000;

describe('waktunyaGanti', () => {
  it('mati tidak pernah mengganti', () => {
    expect(waktunyaGanti('mati', 0, 1e15)).toBe(false);
  });

  it('mengganti tepat saat jeda terlewati', () => {
    expect(waktunyaGanti('15menit', 0, 15 * MENIT - 1)).toBe(false);
    expect(waktunyaGanti('15menit', 0, 15 * MENIT)).toBe(true);
    expect(waktunyaGanti('jam', 0, 59 * MENIT)).toBe(false);
    expect(waktunyaGanti('jam', 0, 60 * MENIT)).toBe(true);
    expect(waktunyaGanti('hari', 0, 24 * 60 * MENIT)).toBe(true);
  });
});

describe('daftar latar', () => {
  it('berputar melewati semua latar lalu kembali ke awal', () => {
    let kini = DAFTAR_LATAR[0];
    const dilewati = DAFTAR_LATAR.map(() => (kini = latarBerikutnya(kini)));
    expect(new Set(dilewati).size).toBe(DAFTAR_LATAR.length);
    expect(kini).toBe(DAFTAR_LATAR[0]);
  });

  it('nilai tersimpan yang tidak dikenal kembali ke fuji', () => {
    expect(latarSah('kyoto')).toBe('kyoto');
    expect(latarSah('paris')).toBe('fuji');
    expect(latarSah(undefined)).toBe('fuji');
  });

  it('setiap latar punya nama dan berkas gambar lengkap', () => {
    for (const id of DAFTAR_LATAR) {
      expect(NAMA_LATAR[id]).toBeTruthy();
      expect(existsSync(`public/aset/latar/${id}-kecil.png`), id).toBe(true);
    }
    for (const id of Object.keys(KONFIG_LATAR))
      for (const bagian of ['depan', 'pagi', 'siang', 'sore', 'malam'])
        expect(existsSync(`public/aset/latar/${id}-${bagian}.png`), `${id}-${bagian}`).toBe(true);
  });
});
