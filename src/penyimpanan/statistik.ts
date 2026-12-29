import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StatePomodoro } from '@/logika/pomodoro';
import {
  bersihkanData,
  segmenFokus,
  tambahKe,
  tambahSegmen,
  type DataStatistik,
} from '@/logika/statistik';
import { tanggalLokal } from '@/logika/tanggal';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreStatistik {
  hari: DataStatistik;
  /** Dipanggil dengan keadaan timer tepat sebelum dijeda, diulang, atau selesai. */
  catatFokus: (timer: StatePomodoro, sekarang: number, tuntas?: boolean) => void;
  catatTugas: (waktu: number, jumlah: 1 | -1) => void;
}

export const useStatistik = create<StoreStatistik>()(
  persist(
    (set) => ({
      hari: {},
      catatFokus: (timer, sekarang, tuntas = false) => {
        const segmen = segmenFokus(timer, sekarang);
        if (!segmen) return;
        set((s) => {
          const hari = tambahSegmen(s.hari, segmen);
          if (!tuntas) return { hari };
          return { hari: tambahKe(hari, tanggalLokal(new Date(segmen.akhir)), { sesi: 1 }) };
        });
      },
      catatTugas: (waktu, jumlah) =>
        set((s) => ({ hari: tambahKe(s.hari, tanggalLokal(new Date(waktu)), { tugas: jumlah }) })),
    }),
    {
      name: 'dp:statistik',
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:statistik', 'statistik', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreStatistik,
      merge: (tersimpan, kini) => ({
        ...kini,
        hari: bersihkanData((tersimpan as Partial<StoreStatistik> | undefined)?.hari),
      }),
      partialize: (s) => ({ hari: s.hari }) as StoreStatistik,
    },
  ),
);
