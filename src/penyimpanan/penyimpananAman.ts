import type { StateStorage } from 'zustand/middleware';

let terkunci = false;
let pelapor: ((pesan: string) => void) | null = null;
let sudahMelapor = false;

export function kunciPenyimpanan() {
  terkunci = true;
}

export function pasangPelaporGalat(fn: ((pesan: string) => void) | null) {
  pelapor = fn;
}

function laporkan() {
  if (sudahMelapor) return;
  sudahMelapor = true;
  pelapor?.('Penyimpanan tidak tersedia — perubahan tidak tersimpan.');
}

export const penyimpananAman: StateStorage = {
  getItem: (kunci) => {
    try {
      return localStorage.getItem(kunci);
    } catch {
      return null;
    }
  },
  setItem: (kunci, nilai) => {
    if (terkunci) return;
    try {
      localStorage.setItem(kunci, nilai);
    } catch {
      laporkan();
    }
  },
  removeItem: (kunci) => {
    if (terkunci) return;
    try {
      localStorage.removeItem(kunci);
    } catch {
      laporkan();
    }
  },
};
