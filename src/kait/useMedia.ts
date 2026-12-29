'use client';

import { useCallback, useSyncExternalStore } from 'react';

/** Mengikuti media query, termasuk saat pengaturan sistem berubah. */
export function useMedia(kueri: string): boolean {
  const langganan = useCallback(
    (ubah: () => void) => {
      const mq = window.matchMedia(kueri);
      mq.addEventListener('change', ubah);
      return () => mq.removeEventListener('change', ubah);
    },
    [kueri],
  );
  return useSyncExternalStore(
    langganan,
    () => window.matchMedia(kueri).matches,
    () => false,
  );
}
