import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreMeta {
  sudahDiisiContoh: boolean;
  tandaiContoh: () => void;
}

export const useMeta = create<StoreMeta>()(
  persist(
    (set) => ({
      sudahDiisiContoh: false,
      tandaiContoh: () => set({ sudahDiisiContoh: true }),
    }),
    {
      name: 'dp:meta',
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreMeta,
      partialize: (s) => ({ sudahDiisiContoh: s.sudahDiisiContoh }) as StoreMeta,
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:meta', 'meta', galat),
    },
  ),
);
