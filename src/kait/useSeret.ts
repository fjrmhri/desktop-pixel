'use client';

import { useCallback, useEffect, useRef, type MouseEvent as PeristiwaReact } from 'react';

interface Penangan {
  gerak: (dx: number, dy: number) => void;
  selesai: (dx: number, dy: number) => void;
}

/**
 * Mengikuti kursor lewat window, bukan setPointerCapture, dan tidak pernah membaca `buttons`.
 * Tetikus yang diteruskan aplikasi wallpaper bisa bergerak dengan tanda tombol yang hilang atau
 * berubah-ubah, sehingga hanya peristiwa lepas yang boleh mengakhiri seretan.
 *
 * Pasang di onPointerDown dan onMouseDown: bila tombol lain dianggap sedang ditekan, Chromium
 * hanya mengirim mousedown dan mouseup.
 */
export function useSeret() {
  const lepas = useRef<(() => void) | null>(null);
  useEffect(() => () => lepas.current?.(), []);

  return useCallback((awal: PeristiwaReact, { gerak, selesai }: Penangan) => {
    if (lepas.current) return;
    const { clientX, clientY } = awal;
    const pointerId = awal.nativeEvent instanceof PointerEvent ? awal.nativeEvent.pointerId : null;
    const pemutus = new AbortController();
    const opsi = { signal: pemutus.signal, capture: true };
    let dx = 0;
    let dy = 0;

    const milikLain = (e: MouseEvent) =>
      pointerId !== null && e instanceof PointerEvent && e.pointerId !== pointerId;
    const catat = (e: MouseEvent) => {
      dx = e.clientX - clientX;
      dy = e.clientY - clientY;
    };
    const berhenti = () => {
      pemutus.abort();
      lepas.current = null;
    };
    const akhiri = () => {
      berhenti();
      selesai(dx, dy);
    };
    const lepaskan = (e: MouseEvent) => {
      if (milikLain(e) || e.button !== 0) return;
      catat(e);
      akhiri();
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (milikLain(e)) return;
        catat(e);
        gerak(dx, dy);
      },
      opsi,
    );
    window.addEventListener('pointerup', lepaskan, opsi);
    window.addEventListener('mouseup', lepaskan, opsi);
    window.addEventListener('pointercancel', (e) => !milikLain(e) && akhiri(), opsi);
    // Peristiwa lepas bisa hilang di luar jendela; tekanan berikutnya mengakhiri seretan lama.
    window.addEventListener('pointerdown', akhiri, opsi);
    lepas.current = berhenti;
  }, []);
}
