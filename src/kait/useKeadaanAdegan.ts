'use client';

import { useEffect, useMemo, useState } from 'react';
import { tentukanPose } from '@/logika/pose';
import { hitungFaseWaktu } from '@/logika/waktu';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import type { KeadaanAdegan } from '@/tipe';
import { useDebug } from './useDebug';
import { useJam } from './useJam';

function pernahKurangiGerak() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useKeadaanAdegan(): KeadaanAdegan {
  const debug = useDebug();
  const sekarang = useJam(60_000);
  const override = usePomodoro((s) => s.overridePose);
  const [seedSesi] = useState<number>(() => Date.now() % 2 ** 31);
  const [kurangiGerak, setKurangiGerak] = useState<boolean>(pernahKurangiGerak);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ubah = () => setKurangiGerak(mq.matches);
    mq.addEventListener('change', ubah);
    return () => mq.removeEventListener('change', ubah);
  }, []);

  return useMemo<KeadaanAdegan>(() => {
    const kategori = debug.cuaca === 'kabut' ? 'berawan' : (debug.cuaca ?? 'berawan');
    const pose = debug.pose ?? tentukanPose({ berjalan: false, mode: 'fokus', override });
    return {
      fase: debug.fase ?? hitungFaseWaktu(sekarang),
      kategori,
      intensitas: debug.intensitas,
      kabut: debug.cuaca === 'kabut',
      anginKmh: 0,
      pose,
      kurangiAnimasi: kurangiGerak,
      beku: debug.beku,
      seed: debug.seed ?? seedSesi,
    };
  }, [debug, sekarang, override, seedSesi, kurangiGerak]);
}
