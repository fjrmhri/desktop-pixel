'use client';

import { useMemo, useState } from 'react';
import { gabungkanKeadaan } from '@/logika/keadaanAdegan';
import { tentukanPose } from '@/logika/pose';
import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { usePratinjau } from '@/penyimpanan/pratinjau';
import type { KeadaanAdegan } from '@/tipe';
import { useDebug } from './useDebug';
import { useJam } from './useJam';
import { useMedia } from './useMedia';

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
  const tema = usePengaturan((s) => s.tema);
  const redupkanLatar = usePengaturan((s) => s.redupkanLatar);
  const sistemGelap = useMedia('(prefers-color-scheme: dark)');
  const kurangiSistem = useMedia('(prefers-reduced-motion: reduce)');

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
        tema,
        sistemGelap,
        redupkanLatar,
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
      tema,
      sistemGelap,
      redupkanLatar,
      kurangiSistem,
      kurangiPengaturan,
      seedSesi,
    ],
  );
}
