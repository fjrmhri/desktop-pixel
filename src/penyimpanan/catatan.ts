import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { WarnaCatatan } from '@/tipe';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

export interface ItemCatatan {
  id: string;
  teks: string;
  warna: WarnaCatatan;
  dibuat: number;
}

export const MAKS_CATATAN = 12;
export const URUTAN_WARNA: WarnaCatatan[] = ['kuning', 'pink', 'hijau', 'biru'];

interface StoreCatatan {
  daftar: ItemCatatan[];
  tambah: (teks?: string, warna?: WarnaCatatan) => string | null;
  ubahTeks: (id: string, teks: string) => void;
  gantiWarna: (id: string) => void;
  hapus: (id: string) => void;
  pulihkan: (item: ItemCatatan) => void;
}

export const useCatatan = create<StoreCatatan>()(
  persist(
    (set, get) => ({
      daftar: [],
      tambah: (teks = '', warna = 'kuning') => {
        if (get().daftar.length >= MAKS_CATATAN) return null;
        const id = crypto.randomUUID();
        set((s) => ({ daftar: [...s.daftar, { id, teks, warna, dibuat: Date.now() }] }));
        return id;
      },
      ubahTeks: (id, teks) =>
        set((s) => ({ daftar: s.daftar.map((c) => (c.id === id ? { ...c, teks } : c)) })),
      gantiWarna: (id) =>
        set((s) => ({
          daftar: s.daftar.map((c) =>
            c.id === id
              ? {
                  ...c,
                  warna: URUTAN_WARNA[(URUTAN_WARNA.indexOf(c.warna) + 1) % URUTAN_WARNA.length],
                }
              : c,
          ),
        })),
      hapus: (id) => set((s) => ({ daftar: s.daftar.filter((c) => c.id !== id) })),
      pulihkan: (item) =>
        set((s) =>
          s.daftar.some((c) => c.id === item.id) || s.daftar.length >= MAKS_CATATAN
            ? s
            : { daftar: [...s.daftar, item] },
        ),
    }),
    {
      name: 'dp:catatan',
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:catatan', 'catatan', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreCatatan,
      partialize: (s) => ({ daftar: s.daftar }) as StoreCatatan,
    },
  ),
);
