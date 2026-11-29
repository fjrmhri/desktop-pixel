import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DAFTAR_KOSONG, type DaftarMusik, type Genre } from '@/logika/musik';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface PreferensiMusik {
  genre: Genre;
  indeks: Record<Genre, number>;
  volume: number;
  acak: boolean;
}

interface StoreMusik extends PreferensiMusik {
  ubah: (patch: Partial<PreferensiMusik>) => void;
  setIndeks: (genre: Genre, indeks: number) => void;
}

export const useMusik = create<StoreMusik>()(
  persist(
    (set) => ({
      genre: 'chill',
      indeks: { chill: 0, jazzy: 0, sleepy: 0 },
      volume: 0.5,
      acak: false,
      ubah: (patch) => set(patch),
      setIndeks: (genre, indeks) => set((s) => ({ indeks: { ...s.indeks, [genre]: indeks } })),
    }),
    {
      name: 'dp:musik',
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreMusik,
      partialize: (s) =>
        ({ genre: s.genre, indeks: s.indeks, volume: s.volume, acak: s.acak }) as StoreMusik,
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:musik', 'musik', galat),
    },
  ),
);

export type StatusMuat = 'memuat' | 'siap' | 'kosong';

interface StatusPemutar {
  daftar: DaftarMusik;
  muat: StatusMuat;
  memutar: boolean;
  posisi: number;
  durasi: number;
  galat: boolean;
}

export const useStatusMusik = create<StatusPemutar>(() => ({
  daftar: DAFTAR_KOSONG,
  muat: 'memuat',
  memutar: false,
  posisi: 0,
  durasi: 0,
  galat: false,
}));
