import { DATA_LIBUR, type HariLibur } from '@/data/liburNasional';
import { formatTanggalSingkat, selisihHari } from './tanggal';

type DataLibur = Record<number, HariLibur[]>;

export function namaTampilan(h: HariLibur): string {
  return h.jenis === 'cuti' ? `Cuti bersama ${h.nama}` : h.nama;
}

export function bangunPeta(data: DataLibur = DATA_LIBUR): Map<string, HariLibur> {
  const peta = new Map<string, HariLibur>();
  for (const daftar of Object.values(data)) for (const h of daftar) peta.set(h.tanggal, h);
  return peta;
}

const PETA_BAWAAN = bangunPeta();

export function cariLibur(tanggal: string): HariLibur | undefined {
  return PETA_BAWAAN.get(tanggal);
}

export function footerLibur(hariIni: string, data: DataLibur = DATA_LIBUR): string {
  const peta = data === DATA_LIBUR ? PETA_BAWAAN : bangunPeta(data);
  const sekarang = peta.get(hariIni);
  if (sekarang) return `Hari ini: ${namaTampilan(sekarang)}`;

  let berikut: HariLibur | undefined;
  for (const h of peta.values()) {
    if (h.tanggal > hariIni && (!berikut || h.tanggal < berikut.tanggal)) berikut = h;
  }
  if (berikut) {
    const n = selisihHari(hariIni, berikut.tanggal);
    const tgl = formatTanggalSingkat(berikut.tanggal).split(' ').slice(0, 2).join(' ');
    return `Berikutnya: ${namaTampilan(berikut)} · ${tgl} · ${n === 1 ? 'besok' : `${n} hari lagi`}`;
  }
  const tahun = Number(hariIni.slice(0, 4));
  return `Data libur ${tahun in data ? tahun + 1 : tahun} belum tersedia`;
}
