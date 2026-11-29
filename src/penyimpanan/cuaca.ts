import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DataCuaca } from '@/layanan/openMeteo';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

export type StatusCuaca = 'diam' | 'memuat' | 'gagal';

interface StoreCuaca {
  kunci: string | null;
  diambilPada: number | null;
  data: DataCuaca | null;
  status: StatusCuaca;
  izinDitolak: boolean;
  simpan: (kunci: string, data: DataCuaca) => void;
  setStatus: (status: StatusCuaca) => void;
  setIzinDitolak: (nilai: boolean) => void;
}

export const useCuacaStore = create<StoreCuaca>()(
  persist(
    (set) => ({
      kunci: null,
      diambilPada: null,
      data: null,
      status: 'diam',
      izinDitolak: false,
      simpan: (kunci, data) => set({ kunci, data, diambilPada: data.diambilPada, status: 'diam' }),
      setStatus: (status) => set({ status }),
      setIzinDitolak: (izinDitolak) => set({ izinDitolak }),
    }),
    {
      name: 'dp:cuaca',
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:cuaca', 'cuaca', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreCuaca,
      partialize: (s) =>
        ({ kunci: s.kunci, diambilPada: s.diambilPada, data: s.data }) as StoreCuaca,
    },
  ),
);
