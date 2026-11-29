import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { terapkanPerubahan, type DataJurnal } from '@/logika/jurnal';
import type { Suasana } from '@/tipe';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreJurnal {
  entri: DataJurnal;
  ubah: (tanggal: string, patch: { teks?: string; suasana?: Suasana | null }) => void;
}

export const useJurnal = create<StoreJurnal>()(
  persist(
    (set) => ({
      entri: {},
      ubah: (tanggal, patch) =>
        set((s) => ({ entri: terapkanPerubahan(s.entri, tanggal, patch, Date.now()) })),
    }),
    {
      name: 'dp:jurnal',
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:jurnal', 'jurnal', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreJurnal,
      partialize: (s) => ({ entri: s.entri }) as StoreJurnal,
    },
  ),
);
