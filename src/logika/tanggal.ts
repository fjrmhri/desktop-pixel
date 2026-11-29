export const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
export const NAMA_BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const dua = (n: number) => String(n).padStart(2, '0');

export function tanggalLokal(d: Date): string {
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

export function uraiTanggal(teks: string): Date {
  const [t, b, h] = teks.split('-').map(Number);
  return new Date(t, b - 1, h);
}

export function selisihHari(dari: string, ke: string): number {
  const a = uraiTanggal(dari);
  const b = uraiTanggal(ke);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

export function tambahHari(teks: string, n: number): string {
  const d = uraiTanggal(teks);
  d.setDate(d.getDate() + n);
  return tanggalLokal(d);
}

export function formatTanggalPanjang(d: Date): string {
  return `${NAMA_HARI[d.getDay()]}, ${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTanggalSingkat(teks: string): string {
  const d = uraiTanggal(teks);
  return `${d.getDate()} ${NAMA_BULAN_SINGKAT[d.getMonth()]} ${d.getFullYear()}`;
}

export function sapaan(d: Date, nama: string): string {
  const j = d.getHours();
  const waktu =
    j >= 4 && j < 11
      ? 'Selamat pagi'
      : j >= 11 && j < 15
        ? 'Selamat siang'
        : j >= 15 && j < 18
          ? 'Selamat sore'
          : 'Selamat malam';
  const n = nama.trim();
  return n ? `${waktu}, ${n}!` : `${waktu}!`;
}

export interface SelHari {
  tanggal: string;
  hari: number;
  bulanIni: boolean;
}

export function gridBulan(tahun: number, bulan: number): SelHari[] {
  const pertama = new Date(tahun, bulan, 1);
  const geser = (pertama.getDay() + 6) % 7;
  const sel: SelHari[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(tahun, bulan, 1 - geser + i);
    sel.push({ tanggal: tanggalLokal(d), hari: d.getDate(), bulanIni: d.getMonth() === bulan });
  }
  return sel;
}
