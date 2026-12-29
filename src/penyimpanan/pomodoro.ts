import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  alihModeUji,
  gantiMode,
  jeda,
  mulai,
  periksaSelesai,
  stateAwal,
  terapkanDurasi,
  ulang,
  type KonfigPomodoro,
  type PeristiwaSelesai,
  type StatePomodoro,
} from '@/logika/pomodoro';
import type { ModePomodoro, Pose } from '@/tipe';
import { usePengaturan } from './pengaturan';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';
import { useStatistik } from './statistik';

export function ambilKonfig(): KonfigPomodoro {
  const p = usePengaturan.getState();
  return { durasi: p.durasi, intervalPanjang: p.intervalPanjang, mulaiOtomatis: p.mulaiOtomatis };
}

interface StorePomodoro extends StatePomodoro {
  overridePose: Pose | null;
  setOverridePose: (pose: Pose | null) => void;
  setTugasFokus: (id: string | null) => void;
  mulaiTimer: () => void;
  jedaTimer: () => void;
  ulangTimer: () => void;
  pilihMode: (mode: ModePomodoro) => void;
  alihUji: () => void;
  terapkanPengaturan: () => void;
  periksa: (sekarang: number) => PeristiwaSelesai | null;
}

const AWAL = stateAwal(
  { durasi: { fokus: 25, istirahat: 5, panjang: 15 }, intervalPanjang: 4, mulaiOtomatis: false },
  0,
);

function ambilState(s: StorePomodoro): StatePomodoro {
  return {
    mode: s.mode,
    berjalan: s.berjalan,
    sisaMs: s.sisaMs,
    selesaiPada: s.selesaiPada,
    sesiHariIni: s.sesiHariIni,
    tugasFokusId: s.tugasFokusId,
    modeUji: s.modeUji,
  };
}

export const usePomodoro = create<StorePomodoro>()(
  persist(
    (set, get) => ({
      ...AWAL,
      sesiHariIni: { tanggal: '', jumlah: 0 },
      overridePose: null,
      setOverridePose: (overridePose) => set({ overridePose }),
      setTugasFokus: (tugasFokusId) => set({ tugasFokusId }),
      mulaiTimer: () =>
        set((s) => ({ ...mulai(ambilState(s), Date.now(), ambilKonfig()), overridePose: null })),
      jedaTimer: () => {
        const sekarang = Date.now();
        useStatistik.getState().catatFokus(ambilState(get()), sekarang);
        set((s) => jeda(ambilState(s), sekarang));
      },
      ulangTimer: () => {
        useStatistik.getState().catatFokus(ambilState(get()), Date.now());
        set((s) => ulang(ambilState(s), ambilKonfig()));
      },
      pilihMode: (mode) =>
        set((s) => {
          const baru = gantiMode(ambilState(s), mode, ambilKonfig());
          return baru === ambilState(s) ? {} : { ...baru, overridePose: null };
        }),
      alihUji: () => set((s) => alihModeUji(ambilState(s), ambilKonfig())),
      terapkanPengaturan: () => set((s) => terapkanDurasi(ambilState(s), ambilKonfig())),
      periksa: (sekarang) => {
        const sebelum = ambilState(get());
        const hasil = periksaSelesai(sebelum, sekarang, ambilKonfig());
        if (!hasil.peristiwa) return null;
        useStatistik.getState().catatFokus(sebelum, sekarang, true);
        set({ ...hasil.state, overridePose: null });
        return hasil.peristiwa;
      },
    }),
    {
      name: 'dp:pomodoro',
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:pomodoro', 'pomodoro', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StorePomodoro,
      partialize: (s) => ambilState(s) as StorePomodoro,
    },
  ),
);
