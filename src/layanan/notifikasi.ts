export type StatusIzin = 'diizinkan' | 'ditolak' | 'belum' | 'tidak didukung';

export function statusIzin(): StatusIzin {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'tidak didukung';
  if (Notification.permission === 'granted') return 'diizinkan';
  if (Notification.permission === 'denied') return 'ditolak';
  return 'belum';
}

export function mintaIzinJikaPerlu() {
  try {
    if ('Notification' in window && Notification.permission === 'default') {
      void Notification.requestPermission();
    }
  } catch {
    /* diabaikan */
  }
}

export function kirimNotifikasi(isi: string) {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Desktop Pixel', { body: isi, icon: '/icon.svg' });
    }
  } catch {
    /* diabaikan */
  }
}

export function pesanSelesai(dari: 'fokus' | 'istirahat' | 'panjang'): string {
  return dari === 'fokus'
    ? 'Fokus selesai! Waktunya istirahat.'
    : 'Istirahat selesai. Siap fokus lagi?';
}
