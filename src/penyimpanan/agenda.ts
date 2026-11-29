import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ItemAgenda } from '@/logika/kalender';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreAgenda {
  daftar: ItemAgenda[];
  tambah: (item: Omit<ItemAgenda, 'id'>) => void;
  ubah: (id: string, patch: Partial<Omit<ItemAgenda, 'id'>>) => void;
  hapus: (id: string) => void;
}

export const useAgenda = create<StoreAgenda>()(
  persist(
    (set) => ({
      daftar: [],
      tambah: (item) =>
        set((s) => ({ daftar: [...s.daftar, { ...item, id: crypto.randomUUID() }] })),
      ubah: (id, patch) =>
        set((s) => ({ daftar: s.daftar.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      hapus: (id) => set((s) => ({ daftar: s.daftar.filter((a) => a.id !== id) })),
    }),
    {
      name: 'dp:agenda',
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:agenda', 'agenda', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreAgenda,
      partialize: (s) => ({ daftar: s.daftar }) as StoreAgenda,
    },
  ),
);
