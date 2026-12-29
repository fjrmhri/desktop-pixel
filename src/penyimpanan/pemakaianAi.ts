import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Pemakaian } from '@/logika/pemakaianAi';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

export type RentangPemakaian = '7' | '30';

interface StorePemakaianAi {
  /** Pengguna sudah menekan Hubungkan; sebelum itu halaman tidak menyentuh jaringan lokal. */
  terhubung: boolean;
  rentang: RentangPemakaian;
  data: Pemakaian | null;
  galat: boolean;
  memuat: boolean;
}

/** Hanya pilihan tampilan yang disimpan; angka pemakaian tetap di memori. */
export const usePemakaianAi = create<StorePemakaianAi>()(
  persist(
    (): StorePemakaianAi => ({
      terhubung: false,
      rentang: '7',
      data: null,
      galat: false,
      memuat: false,
    }),
    {
      name: 'dp:pemakaian-ai',
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StorePemakaianAi,
      partialize: (s) => ({ terhubung: s.terhubung, rentang: s.rentang }) as StorePemakaianAi,
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:pemakaian-ai', 'pemakaian AI', galat),
    },
  ),
);
