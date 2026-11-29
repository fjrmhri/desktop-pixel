import { create } from 'zustand';

export interface AksiToast {
  label: string;
  jalankan: () => void;
}

export interface ItemToast {
  id: number;
  teks: string;
  aksi?: AksiToast;
}

interface StoreToast {
  daftar: ItemToast[];
  tampilkan: (teks: string, aksi?: AksiToast) => void;
  tutup: (id: number) => void;
}

let penghitung = 0;

export const useToast = create<StoreToast>((set, get) => ({
  daftar: [],
  tampilkan: (teks, aksi) => {
    const id = ++penghitung;
    set((s) => ({ daftar: [...s.daftar, { id, teks, aksi }].slice(-3) }));
    setTimeout(() => get().tutup(id), 5000);
  },
  tutup: (id) => set((s) => ({ daftar: s.daftar.filter((t) => t.id !== id) })),
}));
