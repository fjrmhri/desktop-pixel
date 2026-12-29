'use client';

import { mintaIzinJikaPerlu } from '@/layanan/notifikasi';
import { durasiMs, sisaSekarang } from '@/logika/pomodoro';
import { ambilKonfig, usePomodoro } from '@/penyimpanan/pomodoro';
import { useJam } from './useJam';

/** Keadaan timer untuk panel Fokus dan dok. */
export function useTimerFokus() {
  const sekarang = useJam(250);
  const timer = usePomodoro();
  const sisa = sisaSekarang(timer, sekarang);
  const total = durasiMs(timer.mode, ambilKonfig(), timer.modeUji);

  function alih() {
    if (timer.berjalan) {
      timer.jedaTimer();
      return;
    }
    mintaIzinJikaPerlu();
    timer.mulaiTimer();
  }

  return { timer, sekarang, sisa, rasio: Math.min(1, Math.max(0, sisa / total)), alih };
}
