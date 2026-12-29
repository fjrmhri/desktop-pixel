import {
  hitungTunda,
  ringkasCi,
  uraiCommit,
  uraiIssue,
  uraiRepo,
  type DataRepo,
} from '@/logika/github';
import { useGithub, usePilihanGithub, type GalatGithub } from '@/penyimpanan/github';

/*
 * Tanpa login, GitHub memberi 60 permintaan per jam per alamat IP. Satu pembaruan memakai
 * 4 permintaan, jadi jeda 15 menit menghabiskan sekitar 16 per jam. Jangan menambahkan token:
 * semua kode halaman ini terbuka untuk publik.
 */
const API = 'https://api.github.com';
const WAKTU_HABIS_MS = 10_000;
export const SEGAR_MS = 15 * 60_000;
const SEGAR_MANUAL_MS = 60_000;
/** Jeda sebelum mencoba lagi sendiri setelah gagal, agar kegagalan tidak menghabiskan jatah. */
const JEDA_GAGAL_MS = 10 * 60_000;
const SEGAR_DAFTAR_MS = 6 * 3600_000;
const JUMLAH_COMMIT = 10;
const JUMLAH_ISSUE = 100;

let gagal = { kunci: '', pada: 0 };

const kunciPilihan = () => {
  const { akun, repo } = usePilihanGithub.getState();
  return `${akun}/${repo}`;
};

class GalatApi extends Error {
  constructor(readonly jenis: GalatGithub) {
    super(jenis);
  }
}

async function minta(jalur: string): Promise<unknown> {
  const res = await fetch(`${API}${jalur}`, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(WAKTU_HABIS_MS),
  });
  const tundaSampai = hitungTunda(res.status, res.headers, Date.now());
  if (tundaSampai !== null) {
    useGithub.setState({ tundaSampai });
    throw new GalatApi('batas');
  }
  // Daftar commit repo yang masih kosong dijawab 409.
  if (res.status === 409) return [];
  if (res.status === 404) throw new GalatApi('tidakAda');
  if (!res.ok) throw new GalatApi('jaringan');
  return res.json();
}

async function ambilRepo(akun: string, repo: string): Promise<DataRepo> {
  const dasar = `/repos/${encodeURIComponent(akun)}/${encodeURIComponent(repo)}`;
  const [jsonCommit, jsonIssue] = await Promise.all([
    minta(`${dasar}/commits?per_page=${JUMLAH_COMMIT}`),
    minta(`${dasar}/issues?state=open&per_page=${JUMLAH_ISSUE}`),
  ]);
  const commit = uraiCommit(jsonCommit);
  const { pr, issue } = uraiIssue(jsonIssue);
  const sha = commit[0]?.sha;
  const [cek, status] = sha
    ? await Promise.all([
        minta(`${dasar}/commits/${sha}/check-runs?per_page=100`),
        minta(`${dasar}/commits/${sha}/status?per_page=100`),
      ])
    : [{ check_runs: [] }, { statuses: [] }];
  return {
    commit,
    pr,
    issue,
    terpotong: pr.length + issue.length >= JUMLAH_ISSUE,
    ci: ringkasCi(cek, status),
    diambilPada: Date.now(),
  };
}

export async function perbaruiGithub(manual = false): Promise<void> {
  const { memuat, tundaSampai } = useGithub.getState();
  if (memuat) return;
  if (Date.now() < tundaSampai) {
    useGithub.setState({ galat: 'batas' });
    return;
  }
  let diminta = kunciPilihan();
  if (!manual && gagal.kunci === diminta && Date.now() - gagal.pada < JEDA_GAGAL_MS) return;
  const { akun } = usePilihanGithub.getState();
  useGithub.setState({ memuat: true, galat: null });
  try {
    let { daftar } = useGithub.getState();
    if (daftar?.akun !== akun || Date.now() - daftar.diambilPada > SEGAR_DAFTAR_MS) {
      const json = await minta(`/users/${encodeURIComponent(akun)}/repos?sort=pushed&per_page=100`);
      daftar = { akun, isi: uraiRepo(json), diambilPada: Date.now() };
      useGithub.setState({ daftar });
    }
    const pilihan = usePilihanGithub.getState();
    if (pilihan.akun !== akun) return;
    const repo = pilihan.repo || daftar.isi[0]?.nama;
    if (!repo) return;
    if (!pilihan.repo) pilihan.pilihRepo(repo);
    const kunci = `${akun}/${repo}`;
    diminta = kunci;
    const lama = useGithub.getState();
    const umur = lama.data && lama.kunci === kunci ? Date.now() - lama.data.diambilPada : Infinity;
    if (umur < (manual ? SEGAR_MANUAL_MS : SEGAR_MS)) return;
    useGithub.setState({ data: await ambilRepo(akun, repo), kunci });
  } catch (e) {
    gagal = { kunci: diminta, pada: Date.now() };
    useGithub.setState({ galat: e instanceof GalatApi ? e.jenis : 'jaringan' });
  } finally {
    useGithub.setState({ memuat: false });
    // Pilihan bisa berubah saat permintaan berjalan.
    if (kunciPilihan() !== diminta) void perbaruiGithub();
  }
}

/** Berjalan hanya selama panel terbuka. */
export function mulaiPenjadwalGithub(): () => void {
  const segarkan = () => {
    if (document.visibilityState === 'visible') void perbaruiGithub();
  };
  segarkan();
  // Umur data diperiksa di perbaruiGithub; pemeriksaan tiap menit tidak selalu meminta data.
  const interval = setInterval(segarkan, 60_000);
  document.addEventListener('visibilitychange', segarkan);
  const batal = usePilihanGithub.subscribe(segarkan);
  return () => {
    clearInterval(interval);
    document.removeEventListener('visibilitychange', segarkan);
    batal();
  };
}
