import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { latarSah } from '@/adegan/latar/daftar';
import type { JedaLatar } from '@/logika/gantiLatar';
import type { JarakTaskbar, PosisiDok } from '@/logika/tataLetak';
import type { IdTetap } from '@/logika/widgetTetap';
import type { IdLatar, JenisLatar } from '@/tipe';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

export interface Kota {
  nama: string;
  lat: number;
  lon: number;
  label: string;
}

export type TemaPanel = 'otomatis' | 'terang' | 'gelap';

export interface DataPengaturan {
  nama: string;
  namaKucing: string;
  lokasi: { mode: 'otomatis' | 'kota'; kota: Kota | null };
  durasi: { fokus: number; istirahat: number; panjang: number };
  intervalPanjang: number;
  mulaiOtomatis: boolean;
  suara: boolean;
  bunyi: 'berkas' | 'chiptune';
  suasana: boolean;
  volumeSuasana: number;
  kurangiAnimasi: boolean | null;
  tampilkanDetik: boolean;
  jenisLatar: JenisLatar;
  latar: IdLatar;
  jedaLatar: JedaLatar;
  latarSejak: number;
  tema: TemaPanel;
  redupkanLatar: boolean;
  widgetTersembunyi: boolean;
  widgetTetap: Record<IdTetap, boolean>;
  tataTerkunci: boolean;
  dokCiut: boolean;
  posisiDok: PosisiDok;
  jarakTaskbar: JarakTaskbar;
}

interface StorePengaturan extends DataPengaturan {
  ubah: (patch: Partial<DataPengaturan>) => void;
}

export const PENGATURAN_AWAL: DataPengaturan = {
  nama: '',
  namaKucing: 'Oyen',
  lokasi: { mode: 'otomatis', kota: null },
  durasi: { fokus: 25, istirahat: 5, panjang: 15 },
  intervalPanjang: 4,
  mulaiOtomatis: false,
  suara: true,
  bunyi: 'berkas',
  suasana: false,
  volumeSuasana: 0.5,
  kurangiAnimasi: null,
  tampilkanDetik: true,
  jenisLatar: 'gambar',
  latar: 'fuji',
  jedaLatar: 'mati',
  latarSejak: 0,
  tema: 'otomatis',
  redupkanLatar: true,
  widgetTersembunyi: false,
  widgetTetap: { kontribusi: true, token: true, hariIni: true, komputer: false },
  tataTerkunci: false,
  dokCiut: false,
  posisiDok: 'kanan',
  jarakTaskbar: 'otomatis',
};

export const usePengaturan = create<StorePengaturan>()(
  persist(
    (set) => ({
      ...PENGATURAN_AWAL,
      ubah: (patch) => set(patch),
    }),
    {
      name: 'dp:pengaturan',
      onRehydrateStorage: () => (_state, galat) =>
        pulihkanJikaGalat('dp:pengaturan', 'pengaturan', galat),
      version: 1,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state) => state as StorePengaturan,
      merge: (simpan, kini) => {
        const gabung = { ...kini, ...(simpan as Partial<StorePengaturan>) };
        return {
          ...gabung,
          latar: latarSah(gabung.latar),
          widgetTetap: { ...kini.widgetTetap, ...gabung.widgetTetap },
        };
      },
      partialize: (s) => {
        const { ubah, ...data } = s;
        void ubah;
        return data as StorePengaturan;
      },
    },
  ),
);
