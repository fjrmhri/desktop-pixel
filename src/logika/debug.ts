import { DAFTAR_LATAR } from '@/adegan/latar/daftar';
import type { FaseWaktu, IdLatar, Intensitas, Pose } from '@/tipe';

export type CuacaDebug = 'cerah' | 'berawan' | 'hujan' | 'badai' | 'kabut';

export interface ParamDebug {
  aktif: boolean;
  fase: FaseWaktu | null;
  cuaca: CuacaDebug | null;
  intensitas: Intensitas;
  latar: IdLatar | null;
  pose: Pose | null;
  sembunyikanWidget: boolean;
  seed: number | null;
  beku: boolean;
  ekspor: 'ruangan' | null;
}

const FASE: FaseWaktu[] = ['pagi', 'siang', 'sore', 'malam'];
const CUACA: CuacaDebug[] = ['cerah', 'berawan', 'hujan', 'badai', 'kabut'];
const INTENSITAS: Intensitas[] = ['ringan', 'sedang', 'lebat'];
const POSE: Pose[] = ['kerja', 'istirahat'];

function pilih<T extends string>(nilai: string | null, daftar: T[]): T | null {
  return nilai && (daftar as string[]).includes(nilai) ? (nilai as T) : null;
}

export function bacaDebug(search: string): ParamDebug {
  const p = new URLSearchParams(search);
  const aktif = p.get('debug') === '1';
  const kosong: ParamDebug = {
    aktif: false,
    fase: null,
    cuaca: null,
    intensitas: 'sedang',
    latar: null,
    pose: null,
    sembunyikanWidget: false,
    seed: null,
    beku: false,
    ekspor: null,
  };
  if (!aktif) return kosong;
  const seedMentah = p.get('seed');
  const seed = seedMentah !== null && /^-?\d+$/.test(seedMentah) ? Number(seedMentah) : null;
  return {
    aktif: true,
    fase: pilih(p.get('fase'), FASE),
    cuaca: pilih(p.get('cuaca'), CUACA),
    intensitas: pilih(p.get('intensitas'), INTENSITAS) ?? 'sedang',
    latar: pilih(p.get('latar'), DAFTAR_LATAR),
    pose: pilih(p.get('pose'), POSE),
    sembunyikanWidget: p.get('widget') === '0',
    seed,
    beku: p.get('beku') === '1',
    ekspor: p.get('ekspor') === 'ruangan' ? 'ruangan' : null,
  };
}
