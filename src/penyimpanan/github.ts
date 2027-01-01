import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DataRepo, RepoGithub } from '@/logika/github';
import { AKUN_KONTRIBUSI } from '@/logika/kontribusi';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

/** Bawaan diisi agar panel langsung berguna di wallpaper yang keyboard-nya mati. */
export const AKUN_AWAL = AKUN_KONTRIBUSI;
export const REPO_AWAL = 'desktop-pixel';

interface PilihanGithub {
  akun: string;
  repo: string;
  pilihAkun: (akun: string) => void;
  pilihRepo: (repo: string) => void;
}

export const usePilihanGithub = create<PilihanGithub>()(
  persist(
    (set) => ({
      akun: AKUN_AWAL,
      repo: REPO_AWAL,
      pilihAkun: (akun) => set({ akun, repo: '' }),
      pilihRepo: (repo) => set({ repo }),
    }),
    {
      name: 'dp:github',
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as PilihanGithub,
      partialize: (s) => ({ akun: s.akun, repo: s.repo }) as PilihanGithub,
      onRehydrateStorage: () => (_state, galat) => pulihkanJikaGalat('dp:github', 'GitHub', galat),
    },
  ),
);

export type GalatGithub = 'jaringan' | 'tidakAda' | 'batas';

interface DaftarRepo {
  akun: string;
  isi: RepoGithub[];
  diambilPada: number;
}

interface StoreGithub {
  daftar: DaftarRepo | null;
  /** Kunci `akun/repo` milik `data`. */
  kunci: string | null;
  data: DataRepo | null;
  /** Tidak ada permintaan baru sebelum waktu ini. */
  tundaSampai: number;
  memuat: boolean;
  galat: GalatGithub | null;
}

export const useGithub = create<StoreGithub>()(
  persist(
    (): StoreGithub => ({
      daftar: null,
      kunci: null,
      data: null,
      tundaSampai: 0,
      memuat: false,
      galat: null,
    }),
    {
      name: 'dp:github-data',
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StoreGithub,
      partialize: (s) =>
        ({
          daftar: s.daftar,
          kunci: s.kunci,
          data: s.data,
          tundaSampai: s.tundaSampai,
        }) as StoreGithub,
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:github-data', 'GitHub', galat),
    },
  ),
);
