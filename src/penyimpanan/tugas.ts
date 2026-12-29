import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';
import { useStatistik } from './statistik';

export interface ItemTugas {
  id: string;
  teks: string;
  selesai: boolean;
  dibuat: number;
  /** Kosong pada tugas yang selesai sebelum statistik ada. */
  selesaiPada?: number;
}

export type FilterTugas = 'semua' | 'aktif' | 'selesai';
export const MAKS_TUGAS = 100;

interface StoreTugas {
  daftar: ItemTugas[];
  filter: FilterTugas;
  tambah: (teks: string) => void;
  alihSelesai: (id: string) => void;
  ubahTeks: (id: string, teks: string) => void;
  hapus: (id: string) => void;
  hapusSelesai: () => void;
  setFilter: (filter: FilterTugas) => void;
}

export const useTugas = create<StoreTugas>()(
  persist(
    (set, get) => ({
      daftar: [],
      filter: 'semua',
      tambah: (teks) =>
        set((s) =>
          s.daftar.length >= MAKS_TUGAS
            ? s
            : {
                daftar: [
                  ...s.daftar,
                  { id: crypto.randomUUID(), teks, selesai: false, dibuat: Date.now() },
                ],
              },
        ),
      alihSelesai: (id) => {
        const tugas = get().daftar.find((t) => t.id === id);
        if (!tugas) return;
        const selesaiPada = tugas.selesai ? undefined : Date.now();
        const { catatTugas } = useStatistik.getState();
        if (selesaiPada !== undefined) catatTugas(selesaiPada, 1);
        else if (tugas.selesaiPada !== undefined) catatTugas(tugas.selesaiPada, -1);
        set((s) => ({
          daftar: s.daftar.map((t) =>
            t.id === id ? { ...t, selesai: !t.selesai, selesaiPada } : t,
          ),
        }));
      },
      ubahTeks: (id, teks) =>
        set((s) => ({ daftar: s.daftar.map((t) => (t.id === id ? { ...t, teks } : t)) })),
      hapus: (id) => set((s) => ({ daftar: s.daftar.filter((t) => t.id !== id) })),
      hapusSelesai: () => set((s) => ({ daftar: s.daftar.filter((t) => !t.selesai) })),
      setFilter: (filter) => set({ filter }),
    }),
    {
      name: 'dp:tugas',
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:tugas', 'tugas', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreTugas,
      partialize: (s) => ({ daftar: s.daftar, filter: s.filter }) as StoreTugas,
    },
  ),
);
