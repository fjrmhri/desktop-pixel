'use client';

import { useEffect, useState } from 'react';

export function useJam(intervalMs = 1000): number {
  const [sekarang, setSekarang] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setSekarang(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return sekarang;
}
