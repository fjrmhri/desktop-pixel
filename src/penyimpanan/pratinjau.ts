import { create } from 'zustand';
import type { FaseWaktu } from '@/tipe';

export type PratinjauCuaca =
  'cerah' | 'berawan' | 'hujan-ringan' | 'hujan-lebat' | 'badai' | 'kabut';

interface StorePratinjau {
  fase: FaseWaktu | null;
  cuaca: PratinjauCuaca | null;
  setFase: (fase: FaseWaktu | null) => void;
  setCuaca: (cuaca: PratinjauCuaca | null) => void;
}

export const usePratinjau = create<StorePratinjau>((set) => ({
  fase: null,
  cuaca: null,
  setFase: (fase) => set({ fase }),
  setCuaca: (cuaca) => set({ cuaca }),
}));
