'use client';

import { useEffect } from 'react';
import { bunyiSelesai, pasangPembukaAudio } from '@/layanan/audio';
import { kirimNotifikasi, pesanSelesai } from '@/layanan/notifikasi';
import { BATAS_TERLAMBAT_MS, judulDokumen } from '@/logika/pomodoro';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';

function periksaSekarang() {
  const peristiwa = usePomodoro.getState().periksa(Date.now());
  if (!peristiwa || peristiwa.terlambatMs > BATAS_TERLAMBAT_MS) return;
  const p = usePengaturan.getState();
  bunyiSelesai(p.suara, p.bunyi);
  kirimNotifikasi(pesanSelesai(peristiwa.dari));
}

function perbaruiJudul() {
  document.title = judulDokumen(usePomodoro.getState(), Date.now());
}

export function usePomodoroLatar() {
  useEffect(() => {
    const batalAudio = pasangPembukaAudio();
    periksaSekarang();
    perbaruiJudul();
    const detak = setInterval(() => {
      periksaSekarang();
      perbaruiJudul();
    }, 250);
    const terlihat = () => {
      if (document.visibilityState === 'visible') periksaSekarang();
    };
    document.addEventListener('visibilitychange', terlihat);
    const batalPengaturan = usePengaturan.subscribe((baru, lama) => {
      if (
        baru.durasi !== lama.durasi ||
        baru.intervalPanjang !== lama.intervalPanjang ||
        baru.mulaiOtomatis !== lama.mulaiOtomatis
      ) {
        usePomodoro.getState().terapkanPengaturan();
      }
    });
    return () => {
      clearInterval(detak);
      document.removeEventListener('visibilitychange', terlihat);
      batalAudio();
      batalPengaturan();
      document.title = 'Desktop Pixel';
    };
  }, []);
}
