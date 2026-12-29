import { CUACA_TIDAK_DIKETAHUI, labelPratinjau, type InfoCuaca } from '@/data/labelCuaca';
import type { DataCuaca } from '@/layanan/openMeteo';
import type { TemaPanel } from '@/penyimpanan/pengaturan';
import type { PratinjauCuaca } from '@/penyimpanan/pratinjau';
import type { FaseWaktu, IdLatar, KeadaanAdegan, Pose } from '@/tipe';
import type { ParamDebug } from './debug';
import { petakanKodeCuaca } from './cuaca';
import { hitungFaseWaktu } from './waktu';

export interface MasukanKeadaan {
  data: DataCuaca | null;
  pratinjauFase: FaseWaktu | null;
  pratinjauCuaca: PratinjauCuaca | null;
  debug: ParamDebug;
  sekarang: number;
  latar: IdLatar;
  pose: Pose;
  tema: TemaPanel;
  sistemGelap: boolean;
  redupkanLatar: boolean;
  kurangiSistem: boolean;
  kurangiPengaturan: boolean | null;
  seedSesi: number;
}

type CuacaPaksa = Pick<InfoCuaca, 'kategori' | 'intensitas' | 'kabut'>;

export function cuacaDariPratinjau(p: PratinjauCuaca): CuacaPaksa {
  switch (p) {
    case 'cerah':
      return { kategori: 'cerah', intensitas: 'ringan', kabut: false };
    case 'berawan':
      return { kategori: 'berawan', intensitas: 'sedang', kabut: false };
    case 'hujan-ringan':
      return { kategori: 'hujan', intensitas: 'ringan', kabut: false };
    case 'hujan-lebat':
      return { kategori: 'hujan', intensitas: 'lebat', kabut: false };
    case 'badai':
      return { kategori: 'badai', intensitas: 'sedang', kabut: false };
    case 'kabut':
      return { kategori: 'berawan', intensitas: 'sedang', kabut: true };
  }
}

function cuacaDariDebug(d: ParamDebug): CuacaPaksa | null {
  if (!d.cuaca) return null;
  if (d.cuaca === 'kabut') return { kategori: 'berawan', intensitas: d.intensitas, kabut: true };
  return { kategori: d.cuaca, intensitas: d.intensitas, kabut: false };
}

export function cuacaDipaksa(
  debug: ParamDebug,
  pratinjauCuaca: PratinjauCuaca | null,
): CuacaPaksa | null {
  return cuacaDariDebug(debug) ?? (pratinjauCuaca ? cuacaDariPratinjau(pratinjauCuaca) : null);
}

export function labelCuacaTampil(
  data: DataCuaca | null,
  paksa: CuacaPaksa | null,
): { teks: string; pratinjau: boolean } | null {
  if (paksa) {
    return { teks: labelPratinjau(paksa.kategori, paksa.intensitas, paksa.kabut), pratinjau: true };
  }
  if (!data) return null;
  return { teks: petakanKodeCuaca(data.kode).label, pratinjau: false };
}

export function gabungkanKeadaan(m: MasukanKeadaan): KeadaanAdegan {
  const paksa = cuacaDipaksa(m.debug, m.pratinjauCuaca);
  const nyata: InfoCuaca = m.data ? petakanKodeCuaca(m.data.kode) : CUACA_TIDAK_DIKETAHUI;
  const cuaca = paksa ?? nyata;
  const fase =
    m.debug.fase ??
    m.pratinjauFase ??
    hitungFaseWaktu(m.sekarang, m.data?.terbit, m.data?.terbenam);
  const gelap =
    m.tema === 'gelap' || (m.tema === 'otomatis' && (m.sistemGelap || fase === 'malam'));
  return {
    fase,
    gelap,
    redup: gelap && m.redupkanLatar && fase !== 'malam',
    kategori: cuaca.kategori,
    intensitas: cuaca.intensitas,
    kabut: cuaca.kabut,
    anginKmh: paksa ? 0 : (m.data?.anginKmh ?? 0),
    latar: m.debug.ekspor === 'ruangan' ? 'kamar' : (m.debug.latar ?? m.latar),
    pose: m.debug.pose ?? m.pose,
    kurangiAnimasi: m.kurangiPengaturan ?? m.kurangiSistem,
    beku: m.debug.beku,
    seed: m.debug.seed ?? m.seedSesi,
  };
}
