import { create } from 'zustand';

export interface AksiToast {
  label: string;
  jalankan: () => void;
}

export interface ItemToast {
  id: number;
  teks: string;
  aksi?: AksiToast;
  /** Pesan baru menggantikan pesan lama dengan kelompok yang sama. */
  kelompok?: string;
}

interface StoreToast {
  daftar: ItemToast[];
  tampilkan: (teks: string, aksi?: AksiToast, kelompok?: string) => void;
  tutup: (id: number) => void;
}

let penghitung = 0;

export const useToast = create<StoreToast>((set, get) => ({
  daftar: [],
  tampilkan: (teks, aksi, kelompok) => {
    const id = ++penghitung;
    set((s) => {
      const lain = s.daftar.filter((t) => !kelompok || t.kelompok !== kelompok);
      return { daftar: [...lain, { id, teks, aksi, kelompok }].slice(-3) };
    });
    setTimeout(() => get().tutup(id), 5000);
  },
  tutup: (id) => set((s) => ({ daftar: s.daftar.filter((t) => t.id !== id) })),
}));
