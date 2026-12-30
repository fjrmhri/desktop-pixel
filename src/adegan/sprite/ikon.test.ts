import { describe, expect, it } from 'vitest';
import { IKON } from './ikon';

describe('set ikon 16x16', () => {
  it('memuat semua ikon yang diwajibkan', () => {
    const wajib = [
      'jam',
      'cangkir',
      'suasana',
      'statistik',
      'kalender',
      'tugas',
      'pomodoro',
      'jurnal',
      'catatan',
      'pengaturan',
      'layarPenuh',
      'keluarLayarPenuh',
      'rapikan',
      'kunci',
      'kunciBuka',
      'menu',
      'tutup',
      'ciutkan',
      'kiri',
      'kanan',
      'tambah',
      'hapus',
      'centang',
      'muatUlang',
      'fokus',
      'senang',
      'semangat',
      'biasa',
      'lelah',
      'sedih',
      'musik',
      'github',
      'token',
      'komputer',
      'putar',
      'jeda',
      'sebelum',
      'berikut',
      'acak',
      'volume',
      'latar',
      'mata',
      'mataTutup',
      'cerah',
      'bulan',
      'berawan',
      'hujan',
      'badai',
      'kabut',
    ];
    for (const n of wajib) expect(IKON[n], n).toBeDefined();
  });

  it.each(Object.entries(IKON))('%s: 16 baris, tiap baris 16 karakter valid', (_nama, baris) => {
    expect(baris).toHaveLength(16);
    for (const b of baris) {
      expect(b).toHaveLength(16);
      expect(b).toMatch(/^[.#]+$/);
    }
  });
});
