import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  bawaKeDepan,
  hitungTataLetakDefault,
  keRelatif,
  type StatusWidget,
  type TataLetak,
  type TempatSementara,
} from '@/logika/tataLetak';
import { rapikanPanel, tempatSaatDibuka, type Area } from '@/logika/susunPanel';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreTataLetak extends TataLetak {
  siapkan: (area: Area, idCatatan: string[]) => void;
  aturUlang: (area: Area, idCatatan: string[]) => void;
  ubah: (id: string, patch: Partial<StatusWidget>) => void;
  /** Tanpa area, panel dibuka di tempat tersimpannya walau bertumpuk. */
  buka: (id: string, area: Area | null) => void;
  /** Mengembalikan fungsi pembatal, atau null bila layar terlalu kecil. */
  rapikan: (area: Area) => (() => void) | null;
  pindah: (id: string, x: number, y: number, lw: number, lt: number) => void;
  depan: (id: string) => void;
  tambah: (id: string, status: Omit<StatusWidget, 'z'>) => void;
  hapus: (id: string) => void;
  setStatus: (id: string, status: StatusWidget) => void;
}

/** Nilai yang diubah pengguna disimpan dan menggantikan nilai sementaranya. */
function terapkan(s: StatusWidget, patch: Partial<StatusWidget>): StatusWidget {
  const hasil = { ...s, ...patch };
  if (!s.sementara) return hasil;
  const sisa = Object.entries(s.sementara).filter(([kunci]) => !(kunci in patch));
  if (patch.terlihat === false || !sisa.length) delete hasil.sementara;
  else hasil.sementara = Object.fromEntries(sisa) as TempatSementara;
  return hasil;
}

function gantiSementara(
  widget: Record<string, StatusWidget>,
  tempat: Record<string, TempatSementara | undefined>,
) {
  const hasil = { ...widget };
  for (const [id, sementara] of Object.entries(tempat))
    if (hasil[id]) hasil[id] = { ...hasil[id], sementara };
  return hasil;
}

export const useTataLetak = create<StoreTataLetak>()(
  persist(
    (set, get) => ({
      widget: {},
      zTertinggi: 10,
      siapkan: ({ lebar, tinggi, dok }, idCatatan) =>
        set((s) => {
          const bawaan = hitungTataLetakDefault(lebar, tinggi, idCatatan, dok);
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
      aturUlang: ({ lebar, tinggi, dok }, idCatatan) =>
        set(() => hitungTataLetakDefault(lebar, tinggi, idCatatan, dok)),
      ubah: (id, patch) =>
        set((s) =>
          s.widget[id] ? { widget: { ...s.widget, [id]: terapkan(s.widget[id], patch) } } : s,
        ),
      buka: (id, area) =>
        set((s) => {
          const lama = s.widget[id];
          if (!lama) return s;
          const baru = terapkan(lama, { terlihat: true, diciutkan: false });
          if (!lama.terlihat && area) baru.sementara = tempatSaatDibuka(s.widget, id, area);
          return bawaKeDepan({ widget: { ...s.widget, [id]: baru }, zTertinggi: s.zTertinggi }, id);
        }),
      rapikan: (area) => {
        const { widget } = get();
        const tempat = rapikanPanel(widget, area);
        if (!tempat) return null;
        const lama = Object.fromEntries(
          Object.keys(tempat).map((id) => [id, widget[id].sementara]),
        );
        set({ widget: gantiSementara(widget, tempat) });
        return () => set((s) => ({ widget: gantiSementara(s.widget, lama) }));
      },
      pindah: (id, x, y, lw, lt) =>
        set((s) =>
          s.widget[id]
            ? { widget: { ...s.widget, [id]: terapkan(s.widget[id], keRelatif(x, y, lw, lt)) } }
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
