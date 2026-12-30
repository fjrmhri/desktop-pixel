export const ALAMAT_GAME = 'http://127.0.0.1:43117/game';

export const PESAN_TANPA_PROGRAM =
  'Pemakaian AI tidak menjawab. Pasang programnya dan izinkan jaringan lokal.';

const PESAN: Record<string, string> = {
  dibuka: 'Game dibuka di jendela terminal.',
  'sudah-terbuka': 'Game masih terbuka. Cek taskbar.',
  'belum-diatur': 'Game belum diatur di Pemakaian AI.',
  'tidak-ditemukan': 'Berkas game tidak ditemukan. Periksa game.json.',
  gagal: 'Game gagal dibuka. Periksa game.json.',
};

/** Pemakaian AI 1.0 dan versi Node.js menolak POST dengan status 405. */
export function pesanGame(status: number, isi: unknown): string {
  if (status === 405) return 'Perbarui Pemakaian AI agar bisa membuka game.';
  const game = (isi as { game?: unknown } | null)?.game;
  return (typeof game === 'string' && Object.hasOwn(PESAN, game) && PESAN[game]) || PESAN.gagal;
}
