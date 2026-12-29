export type JedaLatar = 'mati' | '15menit' | 'jam' | 'hari';

const MENIT = 60_000;

const JEDA_MS: Record<Exclude<JedaLatar, 'mati'>, number> = {
  '15menit': 15 * MENIT,
  jam: 60 * MENIT,
  hari: 24 * 60 * MENIT,
};

export const PILIHAN_JEDA_LATAR: { id: JedaLatar; label: string }[] = [
  { id: 'mati', label: 'Mati' },
  { id: '15menit', label: 'Setiap 15 menit' },
  { id: 'jam', label: 'Setiap jam' },
  { id: 'hari', label: 'Setiap hari' },
];

export function waktunyaGanti(jeda: JedaLatar, sejak: number, sekarang: number): boolean {
  if (jeda === 'mati' || !(jeda in JEDA_MS)) return false;
  return sekarang - sejak >= JEDA_MS[jeda];
}
