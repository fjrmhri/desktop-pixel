'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LEBAR_RINGKAS, hitungArea, type AreaPanel } from '@/logika/tataLetak';
import { usePengaturan } from '@/penyimpanan/pengaturan';

export interface UkuranViewport extends AreaPanel {
  ringkas: boolean;
}

/** Taskbar bisa muncul setelah wallpaper dimuat dan tidak memicu peristiwa resize. */
const JEDA_CEK_TASKBAR_MS = 10_000;

const baca = () => ({
  lebar: window.innerWidth,
  jendela: window.innerHeight,
  layar: window.screen.height,
  tersedia: window.screen.availHeight,
});

export function useViewportState(): UkuranViewport {
  const [ukuran, setUkuran] = useState(baca);
  const posisiDok = usePengaturan((s) => s.posisiDok);
  const jarak = usePengaturan((s) => s.jarakTaskbar);
  useEffect(() => {
    const ubah = () =>
      setUkuran((lama) => {
        const baru = baca();
        const sama = (Object.keys(baru) as (keyof typeof baru)[]).every((k) => baru[k] === lama[k]);
        return sama ? lama : baru;
      });
    window.addEventListener('resize', ubah);
    const timer = setInterval(ubah, JEDA_CEK_TASKBAR_MS);
    return () => {
      window.removeEventListener('resize', ubah);
      clearInterval(timer);
    };
  }, []);
  return useMemo(() => {
    const { lebar, jendela, layar, tersedia } = ukuran;
    return {
      ...hitungArea(
        { lebar, tinggi: jendela },
        { height: layar, availHeight: tersedia },
        posisiDok,
        jarak,
      ),
      ringkas: lebar < LEBAR_RINGKAS,
    };
  }, [ukuran, posisiDok, jarak]);
}

export const KonteksViewport = createContext<UkuranViewport>({
  lebar: 1920,
  tinggi: 1080,
  atas: 0,
  dok: 0,
  posisiDok: 'kanan',
  taskbar: 0,
  ringkas: false,
});

export function useViewport() {
  return useContext(KonteksViewport);
}
