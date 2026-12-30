'use client';

import { useCallback, useEffect, useRef, type PointerEvent as PeristiwaReact } from 'react';

interface Penangan {
  gerak: (dx: number, dy: number) => void;
  selesai: (dx: number, dy: number) => void;
}

/**
 * Mengikuti kursor lewat window, bukan setPointerCapture. Gerak tetikus yang diteruskan aplikasi
 * wallpaper bisa datang tanpa tanda tombol ditekan; Chromium lalu melepas tangkapan pointer dan
 * panel tertinggal begitu kursor keluar dari bilahnya.
 */
export function useSeret() {
  const lepas = useRef<(() => void) | null>(null);
  useEffect(() => () => lepas.current?.(), []);

  return useCallback((awal: PeristiwaReact, { gerak, selesai }: Penangan) => {
    lepas.current?.();
    const { pointerId, clientX, clientY } = awal;
    const pemutus = new AbortController();
    const opsi = { signal: pemutus.signal, capture: true };
    let dx = 0;
    let dy = 0;
    let tombolTerbaca = false;

    const akhiri = () => {
      pemutus.abort();
      lepas.current = null;
      selesai(dx, dy);
    };
    const catat = (e: PointerEvent) => {
      dx = e.clientX - clientX;
      dy = e.clientY - clientY;
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== pointerId) return;
        const ditekan = (e.buttons & 1) === 1;
        // Tombol dilepas di luar jendela: hanya bisa disimpulkan bila tandanya pernah ada.
        if (tombolTerbaca && !ditekan) return akhiri();
        tombolTerbaca = ditekan;
        catat(e);
        gerak(dx, dy);
      },
      opsi,
    );
    window.addEventListener(
      'pointerup',
      (e) => {
        if (e.pointerId !== pointerId) return;
        catat(e);
        akhiri();
      },
      opsi,
    );
    window.addEventListener('pointercancel', (e) => e.pointerId === pointerId && akhiri(), opsi);
    window.addEventListener('pointerdown', akhiri, opsi);
    lepas.current = () => {
      pemutus.abort();
      lepas.current = null;
    };
  }, []);
}
