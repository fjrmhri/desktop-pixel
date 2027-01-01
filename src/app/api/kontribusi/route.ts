import { AKUN_KONTRIBUSI, uraiGraphql, type Kontribusi } from '@/logika/kontribusi';

/*
 * API GraphQL GitHub selalu meminta token, jadi permintaannya dikirim dari server. Token ada di
 * variabel lingkungan TOKEN_GITHUB dan tidak pernah ikut dalam jawaban atau log.
 */
const ALAMAT = 'https://api.github.com/graphql';
const WAKTU_HABIS_MS = 8_000;
const SEGAR_DETIK = 15 * 60;
const JEDA_GAGAL_DETIK = 60;
const KUERI = `query ($akun: String!) {
  user(login: $akun) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

export const dynamic = 'force-dynamic';

/** Simpanan di memori menahan permintaan yang melewati cache CDN, misalnya dengan kueri acak. */
let simpanan: { sampai: number; hasil: Promise<Kontribusi | null> } | null = null;

async function ambil(token: string): Promise<Kontribusi | null> {
  try {
    const r = await fetch(ALAMAT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: KUERI, variables: { akun: AKUN_KONTRIBUSI } }),
      cache: 'no-store',
      signal: AbortSignal.timeout(WAKTU_HABIS_MS),
    });
    const data = r.ok ? uraiGraphql(await r.json()) : null;
    if (!data) console.error(`Kontribusi GitHub gagal diambil, status ${r.status}`);
    return data;
  } catch {
    console.error('Kontribusi GitHub gagal diambil, GitHub tidak terjangkau');
    return null;
  }
}

export async function GET() {
  const token = process.env.TOKEN_GITHUB?.trim();
  if (!token) return jawabGagal('belum-diatur');
  if (!simpanan || Date.now() >= simpanan.sampai) {
    const baru = { sampai: Date.now() + SEGAR_DETIK * 1000, hasil: ambil(token) };
    simpanan = baru;
    if (!(await baru.hasil)) baru.sampai = Date.now() + JEDA_GAGAL_DETIK * 1000;
  }
  const data = await simpanan.hasil;
  if (!data) return jawabGagal('github');
  return Response.json(data, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${SEGAR_DETIK}` },
  });
}

function jawabGagal(galat: string) {
  return Response.json({ galat }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
