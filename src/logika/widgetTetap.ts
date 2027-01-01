import { agendaPada, type ItemAgenda } from './kalender';
import type { RingkasanPemakaian } from './pemakaianAi';
import { bertumpuk, kotakPanel, type Kotak } from './susunPanel';
import { NAMA_BULAN_SINGKAT, dua, tambahHari, tanggalLokal, uraiTanggal } from './tanggal';
import { MARGIN, UKURAN_WIDGET, type AreaPanel, type StatusWidget } from './tataLetak';

export type IdTetap = 'kontribusi' | 'token' | 'hariIni' | 'komputer';

/** Yang lebih dulu menang bila layar terlalu kecil untuk semuanya. */
export const URUTAN_TETAP: IdTetap[] = ['kontribusi', 'token', 'hariIni', 'komputer'];

/** Sisi satu petak titik dalam piksel. */
export const PETAK = 11;
const MAKS_PEKAN = 53;
const LEBAR_SAMPING = 242;
const TINGGI_GRAFIK = 172;
const SELA = 24;

export const UKURAN_TETAP = {
  token: { lebar: LEBAR_SAMPING, tinggi: TINGGI_GRAFIK },
  hariIni: { lebar: LEBAR_SAMPING, tinggi: 116 },
  komputer: { lebar: LEBAR_SAMPING, tinggi: 140 },
};

export interface LetakTetap {
  kotak: Record<IdTetap, Kotak>;
  pekan: number;
}

type Area = Pick<AreaPanel, 'lebar' | 'tinggi' | 'dok' | 'posisiDok'>;

/** Tempat widget di sudut area panel; koordinatnya sama dengan koordinat panel. */
export function letakTetap(area: Area): LetakTetap {
  const bawah = area.tinggi - area.dok - TINGGI_GRAFIK;
  // Dok samping sudah memberi jarak dari tepi layar.
  const kanan = area.lebar - (area.posisiDok === 'kanan' ? 0 : MARGIN) - LEBAR_SAMPING;
  const pekan = Math.min(MAKS_PEKAN, Math.floor((kanan - SELA - MARGIN) / PETAK));
  const kiriTengah = MARGIN + UKURAN_WIDGET.jam.lebar;
  return {
    pekan,
    kotak: {
      kontribusi: { x: MARGIN, y: bawah, lebar: pekan * PETAK, tinggi: TINGGI_GRAFIK },
      token: { x: kanan, y: bawah, ...UKURAN_TETAP.token },
      hariIni: { x: kanan, y: MARGIN, ...UKURAN_TETAP.hariIni },
      komputer: {
        x: Math.round((kiriTengah + kanan - LEBAR_SAMPING) / 2),
        y: MARGIN,
        ...UKURAN_TETAP.komputer,
      },
    },
  };
}

/** Widget yang tertutup panel, atau yang berebut tempat dengan widget tetap lain di layar kecil. */
export function widgetTertutup(
  letak: LetakTetap,
  tampil: IdTetap[],
  widget: Record<string, StatusWidget>,
  area: Area,
): Set<IdTetap> {
  const terisi = Object.entries(widget)
    .filter(([, s]) => s.terlihat)
    .map(([id, s]) => kotakPanel(id, s, area));
  const tertutup = new Set<IdTetap>();
  for (const id of tampil) {
    const kotak = letak.kotak[id];
    if (terisi.some((k) => bertumpuk(kotak, k))) tertutup.add(id);
    else terisi.push(kotak);
  }
  return tertutup;
}

/** Tempat widget tetap yang masih terlihat di sela panel yang terbuka. */
export function tetapTerlihat(
  pilihan: Record<IdTetap, boolean>,
  widget: Record<string, StatusWidget>,
  area: Area,
): Kotak[] {
  const letak = letakTetap(area);
  const tampil = URUTAN_TETAP.filter((id) => pilihan[id]);
  const tertutup = widgetTertutup(letak, tampil, widget, area);
  return tampil.filter((id) => !tertutup.has(id)).map((id) => letak.kotak[id]);
}

export interface RingkasanAgenda {
  judul: string;
  jam: string | null;
  isi: string;
  keterangan: string;
}

function sisaWaktu(menit: number): string {
  if (menit <= 0) return 'Sekarang';
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  return `${[jam && `${jam} jam`, sisa && `${sisa} menit`].filter(Boolean).join(' ')} lagi`;
}

const menitDari = (jam: string) => Number(jam.slice(0, 2)) * 60 + Number(jam.slice(3, 5));

function agendaMendatang(daftar: ItemAgenda[], hariIni: string): string {
  const tanggal = daftar
    .map((a) => a.tanggal)
    .filter((t) => t > hariIni)
    .sort()[0];
  if (!tanggal) return 'Klik untuk menambah agenda';
  const a = agendaPada(daftar, tanggal)[0];
  const d = uraiTanggal(tanggal);
  const kapan =
    tanggal === tambahHari(hariIni, 1)
      ? 'Besok'
      : `${d.getDate()} ${NAMA_BULAN_SINGKAT[d.getMonth()]}`;
  return `${kapan}: ${a.judul}${a.jam ? `, ${a.jam}` : ''}`;
}

/** Agenda berjam terdekat hari ini, lalu agenda seharian, lalu agenda di hari berikutnya. */
export function ringkasAgenda(daftar: ItemAgenda[], sekarang: Date): RingkasanAgenda {
  const hariIni = tanggalLokal(sekarang);
  const kini = sekarang.getHours() * 60 + sekarang.getMinutes();
  const agenda = agendaPada(daftar, hariIni);
  const berikut = agenda.find((a) => a.jam && menitDari(a.jam) >= kini);
  if (berikut?.jam)
    return {
      judul: 'Agenda berikutnya',
      jam: berikut.jam,
      isi: berikut.judul,
      keterangan: sisaWaktu(menitDari(berikut.jam) - kini),
    };
  const seharian = agenda.find((a) => !a.jam);
  if (seharian)
    return { judul: 'Hari ini', jam: null, isi: seharian.judul, keterangan: 'Seharian' };
  return {
    judul: 'Hari ini',
    jam: null,
    isi: agenda.length ? 'Tidak ada agenda lagi' : 'Tidak ada agenda',
    keterangan: agendaMendatang(daftar, hariIni),
  };
}

/** Tinggi tumpukan titik Claude dan Antigravity per hari, dibandingkan hari tertinggi. */
export function tumpukanToken(
  hari: RingkasanPemakaian['hari'],
  tinggi: number,
): { claude: number; antigravity: number }[] {
  const jumlah = hari.map((h) => h.nilai.claude + h.nilai.antigravity);
  const puncak = Math.max(1, ...jumlah);
  return hari.map((h, i) => {
    if (!jumlah[i]) return { claude: 0, antigravity: 0 };
    const baris = Math.max(1, Math.round((jumlah[i] / puncak) * tinggi));
    const claude = Math.round((h.nilai.claude / jumlah[i]) * baris);
    return { claude, antigravity: baris - claude };
  });
}

/** Jam bila datanya dari hari ini, selain itu tanggalnya. */
export function waktuData(ms: number, sekarang: Date): string {
  const d = new Date(ms);
  return tanggalLokal(d) === tanggalLokal(sekarang)
    ? `${dua(d.getHours())}.${dua(d.getMinutes())}`
    : `${d.getDate()} ${NAMA_BULAN_SINGKAT[d.getMonth()]}`;
}
