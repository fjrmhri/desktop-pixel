export const ALAMAT_POWERSHELL = 'http://127.0.0.1:43117/powershell';

export const PESAN_TANPA_PROGRAM =
  'Pemakaian AI tidak menjawab. Pasang programnya dan izinkan jaringan lokal.';

/** Jendela PowerShell dan izin Windows sudah terlihat sendiri, jadi tidak perlu pemberitahuan. */
const TANPA_PESAN = ['dibuka', 'dibatalkan', 'menunggu'];

const PESAN: Record<string, string> = {
  'belum-diatur': 'Folder PowerShell belum diatur di Pemakaian AI.',
  'tidak-ditemukan': 'Folder tidak ditemukan. Periksa powershell.json.',
  gagal: 'PowerShell gagal dibuka. Periksa powershell.json.',
};

/**
 * Pesan kegagalan, atau `null` bila tidak ada yang perlu diberitahukan.
 * Pemakaian AI sebelum 1.2 dan versi Node.js menolak POST ini dengan status 405.
 */
export function pesanPowershell(status: number, isi: unknown): string | null {
  if (status === 405) return 'Perbarui Pemakaian AI agar bisa membuka PowerShell.';
  const hasil = (isi as { powershell?: unknown } | null)?.powershell;
  if (typeof hasil === 'string' && TANPA_PESAN.includes(hasil)) return null;
  return (typeof hasil === 'string' && Object.hasOwn(PESAN, hasil) && PESAN[hasil]) || PESAN.gagal;
}
