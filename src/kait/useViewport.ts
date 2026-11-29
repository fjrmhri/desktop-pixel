'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { LEBAR_RINGKAS } from '@/logika/tataLetak';

export interface UkuranViewport {
  lebar: number;
  tinggi: number;
  ringkas: boolean;
}

function baca(): UkuranViewport {
  const lebar = window.innerWidth;
  return { lebar, tinggi: window.innerHeight, ringkas: lebar < LEBAR_RINGKAS };
}

export function useViewportState(): UkuranViewport {
  const [ukuran, setUkuran] = useState<UkuranViewport>(baca);
  useEffect(() => {
    const ubah = () => setUkuran(baca());
    window.addEventListener('resize', ubah);
    return () => window.removeEventListener('resize', ubah);
  }, []);
  return ukuran;
}

export const KonteksViewport = createContext<UkuranViewport>({
  lebar: 1920,
  tinggi: 1080,
  ringkas: false,
});

export function useViewport() {
  return useContext(KonteksViewport);
}
