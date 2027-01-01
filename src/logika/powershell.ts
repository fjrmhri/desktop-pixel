export const ALAMAT_POWERSHELL = 'http://127.0.0.1:43117/powershell';

export const PESAN_TANPA_PROGRAM =
  'Pemakaian AI tidak menjawab. Pasang programnya dan izinkan jaringan lokal.';

export const PESAN_MENUNGGU_IZIN =
  'Setujui izin administrator. Bila tidak muncul, klik ikon perisai di taskbar.';

const PESAN: Record<string, string> = {
  dibuka: 'PowerShell admin dibuka.',
  dibatalkan: 'Izin administrator ditolak. PowerShell tidak dibuka.',
  menunggu: PESAN_MENUNGGU_IZIN,
  'belum-diatur': 'Folder PowerShell belum diatur di Pemakaian AI.',
  'tidak-ditemukan': 'Folder tidak ditemukan. Periksa powershell.json.',
  gagal: 'PowerShell gagal dibuka. Periksa powershell.json.',
};

/** Pemakaian AI sebelum 1.2 dan versi Node.js menolak POST ini dengan status 405. */
export function pesanPowershell(status: number, isi: unknown): string {
  if (status === 405) return 'Perbarui Pemakaian AI agar bisa membuka PowerShell.';
  const hasil = (isi as { powershell?: unknown } | null)?.powershell;
  return (typeof hasil === 'string' && Object.hasOwn(PESAN, hasil) && PESAN[hasil]) || PESAN.gagal;
}
