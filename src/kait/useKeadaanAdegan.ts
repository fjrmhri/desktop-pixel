'use client';

import { useEffect, useMemo, useState } from 'react';
import { gabungkanKeadaan } from '@/logika/keadaanAdegan';
import { tentukanPose } from '@/logika/pose';
import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { usePratinjau } from '@/penyimpanan/pratinjau';
import type { KeadaanAdegan } from '@/tipe';
import { useDebug } from './useDebug';
import { useJam } from './useJam';

function kurangiGerakSistem() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useKeadaanAdegan(): KeadaanAdegan {
  const debug = useDebug();
  const sekarang = useJam(60_000);
  const override = usePomodoro((s) => s.overridePose);
  const berjalan = usePomodoro((s) => s.berjalan);
  const modePomodoro = usePomodoro((s) => s.mode);
  const data = useCuacaStore((s) => s.data);
  const pratinjauFase = usePratinjau((s) => s.fase);
  const pratinjauCuaca = usePratinjau((s) => s.cuaca);
  const kurangiPengaturan = usePengaturan((s) => s.kurangiAnimasi);
  const latar = usePengaturan((s) => s.latar);
  const [seedSesi] = useState<number>(() => Date.now() % 2 ** 31);
  const [kurangiSistem, setKurangiSistem] = useState<boolean>(kurangiGerakSistem);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ubah = () => setKurangiSistem(mq.matches);
    mq.addEventListener('change', ubah);
    return () => mq.removeEventListener('change', ubah);
  }, []);

  return useMemo<KeadaanAdegan>(
    () =>
      gabungkanKeadaan({
        data,
        pratinjauFase,
        pratinjauCuaca,
        debug,
        sekarang,
        latar,
        pose: tentukanPose({ berjalan, mode: modePomodoro, override }),
        kurangiSistem,
        kurangiPengaturan,
        seedSesi,
      }),
    [
      data,
      pratinjauFase,
      pratinjauCuaca,
      debug,
      sekarang,
      latar,
      override,
      berjalan,
      modePomodoro,
      kurangiSistem,
      kurangiPengaturan,
      seedSesi,
    ],
  );
}
