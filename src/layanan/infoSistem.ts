import { create } from 'zustand';
import { BATAS_BASI_MS, uraiInfoSistem, type InfoSistem } from '@/logika/infoSistem';

declare global {
  interface Window {
    /** Dipanggil Lively Wallpaper bila wallpaper dijalankan dengan --system-information. */
    livelySystemInformation?: (data: unknown) => void;
  }
}

export const useInfoSistem = create<{ info: InfoSistem | null }>()(() => ({ info: null }));

export function pasangInfoSistem(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  window.livelySystemInformation = (data) => {
    const info = uraiInfoSistem(data);
    if (!info) return;
    clearTimeout(timer);
    timer = setTimeout(() => useInfoSistem.setState({ info: null }), BATAS_BASI_MS);
    useInfoSistem.setState({ info });
  };
  return () => {
    clearTimeout(timer);
    delete window.livelySystemInformation;
  };
}
