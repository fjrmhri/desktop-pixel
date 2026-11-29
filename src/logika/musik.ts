export type Genre = 'chill' | 'jazzy' | 'sleepy';

export const DAFTAR_GENRE: Genre[] = ['chill', 'jazzy', 'sleepy'];
export const NAMA_GENRE: Record<Genre, string> = {
  chill: 'Chill',
  jazzy: 'Jazzy',
  sleepy: 'Sleepy',
};

export interface Lagu {
  id: string;
  src: string;
  judul: string;
  artis: string;
  nomor: number;
}

export type DaftarMusik = Record<Genre, Lagu[]>;

export const DAFTAR_KOSONG: DaftarMusik = { chill: [], jazzy: [], sleepy: [] };

const KATA_BISING = new Set(['main', 'version', 'loop', 'soundroll', 'mix', 'edit', 'final']);

function hurufJudul(kata: string): string {
  if (kata === '+' || kata === '&') return kata;
  return kata.charAt(0).toUpperCase() + kata.slice(1).toLowerCase();
}

export function bersihkanJudul(mentah: string, genre: Genre, nomor: number): string {
  let t = mentah.trim();
  if (!t.includes(' ') && /[-_]/.test(t)) {
    t = t
      .split(/[-_]+/)
      .filter((k) => k && !/\d/.test(k) && !KATA_BISING.has(k.toLowerCase()) && k.length > 1)
      .join(' ');
  }
  t = t
    .replace(/^\s*\d+\s*-\s*/, '')
    .replace(/\b\d+\s*bpm\b/gi, '')
    .replace(/\s*-\s*/g, ' · ')
    .replace(/\s+/g, ' ')
    .replace(/^(\s*·\s*)+|(\s*·\s*)+$/g, '')
    .replace(/(\s*·\s*){2,}/g, ' · ')
    .trim();
  const semuaBesar = t === t.toUpperCase();
  const semuaKecil = t === t.toLowerCase();
  if (semuaBesar || semuaKecil) t = t.split(' ').map(hurufJudul).join(' ');
  return t || `${NAMA_GENRE[genre]} ${nomor}`;
}

export function indeksBerikut(
  indeks: number,
  jumlah: number,
  acak: boolean,
  r: () => number,
): number {
  if (jumlah <= 0) return 0;
  if (acak && jumlah > 1) {
    const geser = 1 + Math.floor(r() * (jumlah - 1));
    return (indeks + geser) % jumlah;
  }
  return (indeks + 1) % jumlah;
}

export function indeksSebelum(indeks: number, jumlah: number): number {
  if (jumlah <= 0) return 0;
  return (indeks - 1 + jumlah) % jumlah;
}

export function formatDurasi(detik: number): string {
  if (!Number.isFinite(detik) || detik < 0) return '0:00';
  const s = Math.floor(detik);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function validasiDaftar(json: unknown): DaftarMusik {
  const hasil: DaftarMusik = { chill: [], jazzy: [], sleepy: [] };
  if (typeof json !== 'object' || json === null) return hasil;
  for (const g of DAFTAR_GENRE) {
    const l = (json as Record<string, unknown>)[g];
    if (!Array.isArray(l)) continue;
    hasil[g] = l.filter(
      (x): x is Lagu =>
        typeof x === 'object' &&
        x !== null &&
        typeof (x as Lagu).id === 'string' &&
        typeof (x as Lagu).src === 'string',
    );
  }
  return hasil;
}
