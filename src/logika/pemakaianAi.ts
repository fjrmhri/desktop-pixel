import { tambahHari } from './tanggal';

export type IdSumber = 'claude' | 'antigravity';

export interface PemakaianHarian {
  tanggal: string;
  model: string;
  masuk: number;
  keluar: number;
  cacheTulis: number;
  cacheBaca: number;
}

export interface SumberPemakaian {
  id: IdSumber;
  ditemukan: boolean;
  takTerbaca: number;
  harian: PemakaianHarian[];
}

export interface Pemakaian {
  dibuat: string;
  sumber: SumberPemakaian[];
}

export const ALAMAT_PEMBACA = 'http://127.0.0.1:43117/pemakaian';
export const SUMBER: { id: IdSumber; nama: string }[] = [
  { id: 'claude', nama: 'Claude' },
  { id: 'antigravity', nama: 'Antigravity' },
];

const bilangan = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

/** Memeriksa jawaban pembaca lokal; null bila bukan format yang dikenal. */
export function uraiPemakaian(isi: unknown): Pemakaian | null {
  const p = isi as { versi?: unknown; dibuat?: unknown; sumber?: unknown } | null;
  if (p?.versi !== 1 || typeof p.dibuat !== 'string' || !Array.isArray(p.sumber)) return null;
  if (Number.isNaN(Date.parse(p.dibuat))) return null;
  const sumber = SUMBER.map(({ id }): SumberPemakaian => {
    const s = (p.sumber as Partial<SumberPemakaian>[]).find((x) => x?.id === id);
    const harian = Array.isArray(s?.harian) ? s.harian : [];
    return {
      id,
      ditemukan: s?.ditemukan === true,
      takTerbaca: bilangan(s?.takTerbaca),
      harian: harian
        .filter((h) => /^\d{4}-\d{2}-\d{2}$/.test(h?.tanggal))
        .map((h) => ({
          tanggal: h.tanggal,
          model: String(h.model),
          masuk: bilangan(h.masuk),
          keluar: bilangan(h.keluar),
          cacheTulis: bilangan(h.cacheTulis),
          cacheBaca: bilangan(h.cacheBaca),
        })),
    };
  });
  return { dibuat: p.dibuat, sumber };
}

/** Token baru saja; pembacaan cache dipisah karena mengulang konteks yang sama di tiap permintaan. */
export const tokenBaru = (h: PemakaianHarian) => h.masuk + h.cacheTulis + h.keluar;

export interface TotalSumber {
  baru: number;
  hariIni: number;
  masuk: number;
  keluar: number;
  cacheBaca: number;
}

export interface RingkasanPemakaian {
  hari: { tanggal: string; nilai: Record<IdSumber, number> }[];
  total: Record<IdSumber, TotalSumber>;
  model: { nama: string; sumber: IdSumber; baru: number }[];
}

export function ringkasPemakaian(
  sumber: SumberPemakaian[],
  hariIni: string,
  jumlahHari: number,
): RingkasanPemakaian {
  const hari = Array.from({ length: jumlahHari }, (_, i) => ({
    tanggal: tambahHari(hariIni, i - jumlahHari + 1),
    nilai: { claude: 0, antigravity: 0 },
  }));
  const kosong = (): TotalSumber => ({ baru: 0, hariIni: 0, masuk: 0, keluar: 0, cacheBaca: 0 });
  const total = { claude: kosong(), antigravity: kosong() };
  const model = new Map<string, RingkasanPemakaian['model'][number]>();

  for (const s of sumber) {
    for (const h of s.harian) {
      const kolom = hari.find((x) => x.tanggal === h.tanggal);
      if (!kolom) continue;
      const baru = tokenBaru(h);
      const t = total[s.id];
      kolom.nilai[s.id] += baru;
      t.baru += baru;
      t.masuk += h.masuk + h.cacheTulis;
      t.keluar += h.keluar;
      t.cacheBaca += h.cacheBaca;
      if (h.tanggal === hariIni) t.hariIni += baru;
      const nama = namaModel(h.model);
      const kunci = `${s.id}:${nama}`;
      const m = model.get(kunci) ?? { nama, sumber: s.id, baru: 0 };
      m.baru += baru;
      model.set(kunci, m);
    }
  }
  return { hari, total, model: [...model.values()].sort((a, b) => b.baru - a.baru) };
}

/** claude-opus-5-5-20260101 menjadi Opus 5.5; nama lain dibiarkan apa adanya. */
export function namaModel(id: string): string {
  const cocok = /^claude-([a-z]+)-(\d+(?:-\d{1,2})?)(?:-\d{8})?(?:\[.*\])?$/.exec(id);
  if (!cocok) return id;
  return `${cocok[1][0].toUpperCase()}${cocok[1].slice(1)} ${cocok[2].replace('-', '.')}`;
}

export function formatToken(n: number): string {
  const [bagi, satuan] =
    n >= 999_500_000
      ? [1e9, ' M']
      : n >= 999_500
        ? [1e6, ' jt']
        : n >= 1000
          ? [1e3, ' rb']
          : [1, ''];
  const nilai = n / bagi;
  const desimal = bagi > 1 && nilai < 99.95 ? 1 : 0;
  return `${nilai.toLocaleString('id-ID', { maximumFractionDigits: desimal })}${satuan}`;
}
