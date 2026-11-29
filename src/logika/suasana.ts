import type { FaseWaktu, Intensitas, KategoriCuaca } from '@/tipe';

export interface MasukanSuasana {
  aktif: boolean;
  volume: number;
  kategori: KategoriCuaca;
  intensitas: Intensitas;
  fase: FaseWaktu;
  anginKmh: number;
}

export interface ParameterSuasana {
  hujan: number;
  tetesPerDetik: number;
  talangPerDetik: number;
  dengung: number;
  jedaMobil: [number, number];
  basah: boolean;
  angin: number;
  master: number;
}

const HUJAN: Record<Intensitas, [number, number, number]> = {
  ringan: [0.1, 5, 0.3],
  sedang: [0.18, 12, 0.6],
  lebat: [0.28, 24, 0.9],
};

export function parameterSuasana(m: MasukanSuasana): ParameterSuasana {
  const adaHujan = m.kategori === 'hujan' || m.kategori === 'badai';
  const [hujan, tetes, talang] = adaHujan ? HUJAN[m.intensitas] : [0, 0, 0];
  const badai = m.kategori === 'badai';
  const malam = m.fase === 'malam';
  return {
    hujan: hujan + (badai ? 0.06 : 0),
    tetesPerDetik: tetes + (badai ? 4 : 0),
    talangPerDetik: talang,
    dengung: (malam ? 0.03 : 0.05) + (adaHujan ? 0.01 : 0),
    jedaMobil: badai ? [10, 22] : malam ? [9, 20] : [4, 11],
    basah: adaHujan,
    angin: Math.min(Math.max(m.anginKmh, 0), 40) / 40,
    master: m.aktif ? Math.min(Math.max(m.volume, 0), 1) * 0.9 : 0,
  };
}

export function jedaPoisson(perDetik: number, r: number): number {
  if (perDetik <= 0) return Infinity;
  return -Math.log(1 - Math.min(r, 0.999999)) / perDetik;
}
