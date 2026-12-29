import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  bawaKeDepan,
  hitungTataLetakDefault,
  keRelatif,
  type StatusWidget,
  type TataLetak,
} from '@/logika/tataLetak';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreTataLetak extends TataLetak {
  siapkan: (lw: number, lt: number, idCatatan: string[]) => void;
  aturUlang: (lw: number, lt: number, idCatatan: string[]) => void;
  ubah: (id: string, patch: Partial<StatusWidget>) => void;
  pindah: (id: string, x: number, y: number, lw: number, lt: number) => void;
  depan: (id: string) => void;
  tambah: (id: string, status: Omit<StatusWidget, 'z'>) => void;
  hapus: (id: string) => void;
  setStatus: (id: string, status: StatusWidget) => void;
}

export const useTataLetak = create<StoreTataLetak>()(
  persist(
    (set) => ({
      widget: {},
      zTertinggi: 10,
      siapkan: (lw, lt, idCatatan) =>
        set((s) => {
          const bawaan = hitungTataLetakDefault(lw, lt, idCatatan);
          const widget = { ...s.widget };
          let berubah = false;
          for (const [id, status] of Object.entries(bawaan.widget)) {
            if (!widget[id]) {
              widget[id] = status;
              berubah = true;
            }
          }
          if (!berubah) return s;
          return { widget, zTertinggi: Math.max(s.zTertinggi, bawaan.zTertinggi) };
        }),
      aturUlang: (lw, lt, idCatatan) => set(() => hitungTataLetakDefault(lw, lt, idCatatan)),
      ubah: (id, patch) =>
        set((s) =>
          s.widget[id] ? { widget: { ...s.widget, [id]: { ...s.widget[id], ...patch } } } : s,
        ),
      pindah: (id, x, y, lw, lt) =>
        set((s) =>
          s.widget[id]
            ? { widget: { ...s.widget, [id]: { ...s.widget[id], ...keRelatif(x, y, lw, lt) } } }
            : s,
        ),
      depan: (id) => set((s) => bawaKeDepan({ widget: s.widget, zTertinggi: s.zTertinggi }, id)),
      tambah: (id, status) =>
        set((s) => {
          const z = s.zTertinggi + 1;
          return { widget: { ...s.widget, [id]: { ...status, z } }, zTertinggi: z };
        }),
      setStatus: (id, status) => set((s) => ({ widget: { ...s.widget, [id]: status } })),
      hapus: (id) =>
        set((s) => {
          const widget = { ...s.widget };
          delete widget[id];
          return { widget };
        }),
    }),
    {
      name: 'dp:tata-letak',
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:tata-letak', 'tata letak', galat),
      version: 2,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state, versi) => {
        const lama = state as StoreTataLetak;
        if (versi >= 2) return lama;
        // Tata letak v1 dibuat untuk panel lama yang selalu terbuka; hanya catatan yang dibawa.
        const widget = Object.fromEntries(
          Object.entries(lama.widget ?? {}).filter(([id]) => id.startsWith('catatan:')),
        );
        return { ...lama, widget };
      },
      partialize: (s) => ({ widget: s.widget, zTertinggi: s.zTertinggi }) as StoreTataLetak,
    },
  ),
);
