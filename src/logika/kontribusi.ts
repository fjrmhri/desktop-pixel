import { NAMA_BULAN_SINGKAT, selisihHari, tambahHari, uraiTanggal } from './tanggal';

export const AKUN_KONTRIBUSI = 'fjrmhri';
export const HARI_SEPEKAN = 7;

/** Kalender setahun tanpa celah; hari ke-i adalah `awal` ditambah i hari. */
export interface Kontribusi {
  total: number;
  awal: string;
  jumlah: number[];
  /** Satu angka 0 sampai 4 per hari, sesuai pembagian kuartil dari GitHub. */
  tingkat: string;
}

const TINGKAT: Record<string, string> = {
  NONE: '0',
  FIRST_QUARTILE: '1',
  SECOND_QUARTILE: '2',
  THIRD_QUARTILE: '3',
  FOURTH_QUARTILE: '4',
};
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const MAKS_HARI = 400;

const cacah = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;

interface HariGraphql {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}

/** Mengurai jawaban GraphQL `contributionCalendar`; null bila bentuknya tidak dikenal. */
export function uraiGraphql(isi: unknown): Kontribusi | null {
  const kalender = (
    isi as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions?: unknown;
              weeks?: { contributionDays?: HariGraphql[] }[];
            };
          };
        };
      };
    } | null
  )?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!Array.isArray(kalender?.weeks)) return null;
  const hari = kalender.weeks.flatMap((w) => w?.contributionDays ?? []);
  return uraiKontribusi({
    total: kalender.totalContributions,
    awal: hari[0]?.date,
    jumlah: hari.map((h) => h.contributionCount),
    tingkat: hari.map((h) => TINGKAT[h.contributionLevel] ?? '?').join(''),
  });
}

/** Memeriksa jawaban server sendiri sebelum dipakai atau disimpan. */
export function uraiKontribusi(isi: unknown): Kontribusi | null {
  const k = isi as Partial<Kontribusi> | null;
  if (!k || !cacah(k.total) || typeof k.awal !== 'string' || !POLA_TANGGAL.test(k.awal))
    return null;
  if (!Array.isArray(k.jumlah) || !k.jumlah.length || k.jumlah.length > MAKS_HARI) return null;
  if (!k.jumlah.every(cacah)) return null;
  if (typeof k.tingkat !== 'string' || !/^[0-4]+$/.test(k.tingkat)) return null;
  if (k.tingkat.length !== k.jumlah.length) return null;
  return { total: k.total, awal: k.awal, jumlah: k.jumlah, tingkat: k.tingkat };
}

export function jumlahPada(k: Kontribusi, tanggal: string): number {
  return k.jumlah[selisihHari(k.awal, tanggal)] ?? 0;
}

export interface KisiKontribusi {
  pekan: number;
  /** Letak titik per tingkat, kolom pekan dan baris hari. */
  titik: [number, number][][];
  bulan: { kolom: number; nama: string }[];
}

const JARAK_BULAN = 3;

/** Kolom pekan pertama yang ditampilkan bila tempatnya hanya cukup untuk `maksPekan`. */
export const pekanAwal = (k: Kontribusi, maksPekan: number) =>
  Math.max(0, Math.ceil(k.jumlah.length / HARI_SEPEKAN) - maksPekan);

/** GitHub memulai pekan dari hari Minggu, dan `awal` selalu hari Minggu. */
export function susunKisi(k: Kontribusi, maksPekan: number): KisiKontribusi {
  const geser = pekanAwal(k, maksPekan);
  const pekan = Math.ceil(k.jumlah.length / HARI_SEPEKAN) - geser;
  const titik: KisiKontribusi['titik'] = [[], [], [], [], []];
  [...k.tingkat].forEach((t, i) => {
    const kolom = Math.floor(i / HARI_SEPEKAN) - geser;
    if (kolom >= 0) titik[Number(t)].push([kolom, i % HARI_SEPEKAN]);
  });
  const ganti: { kolom: number; nama: string }[] = [];
  for (let kolom = 0; kolom < pekan; kolom++) {
    const bulan = uraiTanggal(tambahHari(k.awal, (kolom + geser) * HARI_SEPEKAN)).getMonth();
    const nama = NAMA_BULAN_SINGKAT[bulan];
    if (ganti.at(-1)?.nama !== nama) ganti.push({ kolom, nama });
  }
  const bulan = ganti.filter((b, i) => (ganti[i + 1]?.kolom ?? pekan) - b.kolom >= JARAK_BULAN);
  return { pekan, titik, bulan };
}
