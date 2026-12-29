import { describe, expect, it } from 'vitest';
import { formatGb, formatLaju, uraiInfoSistem } from './infoSistem';

const CONTOH = {
  NameCpu: 'Prosesor Uji ',
  NameGpu: 'GPU Uji',
  NameNetCard: 'Kartu Uji',
  CurrentCpu: 23.6,
  CurrentGpu3D: 12.2,
  CurrentRamAvail: 6144,
  CurrentNetDown: 2_097_152,
  CurrentNetUp: 51_200,
  TotalRam: 16384,
};

describe('uraiInfoSistem', () => {
  it('mengurai string JSON dari Lively', () => {
    expect(uraiInfoSistem(JSON.stringify(CONTOH))).toEqual({
      namaCpu: 'Prosesor Uji',
      namaGpu: 'GPU Uji',
      namaJaringan: 'Kartu Uji',
      cpu: 24,
      gpu: 12,
      ram: { terpakai: 10240, total: 16384 },
      jaringan: { unduh: 2_097_152, unggah: 51_200 },
    });
  });

  it('membatasi persentase pada 100', () => {
    const d = uraiInfoSistem({ ...CONTOH, CurrentCpu: 100.4, CurrentGpu3D: 137 });
    expect(d).toMatchObject({ cpu: 100, gpu: 100 });
  });

  it('bagian yang gagal dibaca menjadi null, bukan angka nol', () => {
    const d = uraiInfoSistem({
      ...CONTOH,
      NameGpu: null,
      NameNetCard: null,
      CurrentRamAvail: 0,
    });
    expect(d).toMatchObject({ gpu: null, ram: null, jaringan: null });
  });

  it.each(['bukan json', 'null', '{}', null, undefined, { CurrentCpu: 'x' }])(
    'menolak data tidak dikenal: %s',
    (d) => expect(uraiInfoSistem(d)).toBeNull(),
  );
});

describe('format', () => {
  it('memakai satuan yang mudah dibaca', () => {
    expect(formatGb(10240)).toBe('10,0');
    expect(formatLaju(0)).toBe('0 KB/s');
    expect(formatLaju(51_200)).toBe('50 KB/s');
    expect(formatLaju(2_097_152)).toBe('2,0 MB/s');
  });
});
