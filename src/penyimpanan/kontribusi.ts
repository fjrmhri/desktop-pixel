import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Kontribusi } from '@/logika/kontribusi';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreKontribusi {
  data: Kontribusi | null;
  diambilPada: number;
  galat: boolean;
}

export const useKontribusi = create<StoreKontribusi>()(
  persist((): StoreKontribusi => ({ data: null, diambilPada: 0, galat: false }), {
    name: 'dp:kontribusi',
    version: 1,
    storage: createJSONStorage(() => penyimpananAman),
    migrate: (state) => state as StoreKontribusi,
    partialize: (s) => ({ data: s.data, diambilPada: s.diambilPada }) as StoreKontribusi,
    onRehydrateStorage: () => (_state, galat) =>
      pulihkanJikaGalat('dp:kontribusi', 'kontribusi GitHub', galat),
  }),
);
