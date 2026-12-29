export interface RepoGithub {
  nama: string;
  cabang: string;
}

export interface CommitGithub {
  sha: string;
  judul: string;
  penulis: string;
  waktu: number;
  url: string;
}

export interface ItemGithub {
  nomor: number;
  judul: string;
  waktu: number;
  url: string;
  draf: boolean;
}

export type StatusCi = 'lulus' | 'gagal' | 'berjalan' | 'kosong';

export interface RingkasanCi {
  status: StatusCi;
  jumlah: number;
  /** Nama pemeriksaan yang gagal atau masih berjalan. */
  sorotan: string[];
}

export interface DataRepo {
  commit: CommitGithub[];
  pr: ItemGithub[];
  issue: ItemGithub[];
  /** Halaman issue penuh, jadi jumlah PR dan issue adalah batas bawah. */
  terpotong: boolean;
  ci: RingkasanCi;
  diambilPada: number;
}

type Objek = Record<string, unknown>;

const obj = (n: unknown): Objek => (typeof n === 'object' && n !== null ? (n as Objek) : {});
const teks = (n: unknown): string => (typeof n === 'string' ? n : '');
const waktu = (n: unknown): number => Date.parse(teks(n)) || 0;

function larik(n: unknown, nama: string): Objek[] {
  if (!Array.isArray(n)) throw new Error(`Respons ${nama} tidak valid`);
  return n.map(obj);
}

/** Hanya tautan GitHub yang boleh dibuka dari panel. */
const tautan = (n: unknown): string =>
  teks(n).startsWith('https://github.com/') ? teks(n) : 'https://github.com/';

export function akunSah(nama: string): boolean {
  return /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(nama);
}

export function uraiRepo(json: unknown): RepoGithub[] {
  return larik(json, 'daftar repo')
    .map((r) => ({ nama: teks(r.name), cabang: teks(r.default_branch) }))
    .filter((r) => r.nama && r.cabang);
}

export function uraiCommit(json: unknown): CommitGithub[] {
  return larik(json, 'commit').map((c) => {
    const isi = obj(c.commit);
    const penulis = obj(isi.author);
    return {
      sha: teks(c.sha),
      judul: teks(isi.message).split('\n')[0],
      penulis: teks(obj(c.author).login) || teks(penulis.name),
      waktu: waktu(obj(isi.committer).date ?? penulis.date),
      url: tautan(c.html_url),
    };
  });
}

/** Endpoint issue juga memuat pull request, ditandai kunci `pull_request`. */
export function uraiIssue(json: unknown): { pr: ItemGithub[]; issue: ItemGithub[] } {
  const pr: ItemGithub[] = [];
  const issue: ItemGithub[] = [];
  for (const i of larik(json, 'issue')) {
    (i.pull_request ? pr : issue).push({
      nomor: Number(i.number) || 0,
      judul: teks(i.title),
      waktu: waktu(i.created_at),
      url: tautan(i.html_url),
      draf: i.draft === true,
    });
  }
  return { pr, issue };
}

const LULUS = ['success', 'neutral', 'skipped'];

/** Menggabungkan check run (GitHub Actions) dan commit status (misalnya Vercel). */
export function ringkasCi(jsonCek: unknown, jsonStatus: unknown): RingkasanCi {
  const semua: { nama: string; status: StatusCi }[] = [
    ...larik(obj(jsonCek).check_runs, 'check run').map((c) => ({
      nama: teks(c.name),
      status: (c.status !== 'completed'
        ? 'berjalan'
        : LULUS.includes(teks(c.conclusion))
          ? 'lulus'
          : 'gagal') as StatusCi,
    })),
    ...larik(obj(jsonStatus).statuses, 'status commit').map((s) => ({
      nama: teks(s.context),
      status: (s.state === 'success'
        ? 'lulus'
        : s.state === 'pending'
          ? 'berjalan'
          : 'gagal') as StatusCi,
    })),
  ];
  const milik = (status: StatusCi) => semua.filter((s) => s.status === status).map((s) => s.nama);
  const gagal = milik('gagal');
  const berjalan = milik('berjalan');
  const status: StatusCi = gagal.length
    ? 'gagal'
    : berjalan.length
      ? 'berjalan'
      : semua.length
        ? 'lulus'
        : 'kosong';
  return { status, jumlah: semua.length, sorotan: gagal.length ? gagal : berjalan };
}

/** Waktu boleh mencoba lagi setelah ditolak, atau null bila bukan soal batas permintaan. */
export function hitungTunda(
  kode: number,
  header: { get(nama: string): string | null },
  sekarang: number,
): number | null {
  if (kode !== 403 && kode !== 429) return null;
  const jeda = Number(header.get('retry-after'));
  if (jeda > 0) return sekarang + jeda * 1000;
  const reset = Number(header.get('x-ratelimit-reset')) * 1000;
  if (header.get('x-ratelimit-remaining') === '0' && reset > sekarang) return reset;
  return sekarang + 60_000;
}

export function formatLalu(waktuMs: number, sekarang: number): string {
  const menit = Math.floor((sekarang - waktuMs) / 60_000);
  if (menit < 1) return 'baru saja';
  if (menit < 60) return `${menit} mnt lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari < 30) return `${hari} hari lalu`;
  const bulan = Math.floor(hari / 30);
  return hari < 365 ? `${bulan} bln lalu` : `${Math.floor(hari / 365)} thn lalu`;
}
