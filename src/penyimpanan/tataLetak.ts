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
import {
  grupDari,
  ikutiTempat,
  pakaiUkuranBawaan,
  satukanGrup,
  tabTampil,
  type TabTerakhir,
} from '@/logika/grup';
import { rapikanPanel, tempatSaatDibuka, type Area, type Kotak } from '@/logika/susunPanel';
import type { IdWidget } from '@/tipe';
import { pulihkanJikaGalat } from './pemulih';
import { penyimpananAman } from './penyimpananAman';

interface StoreTataLetak extends TataLetak {
  tab: TabTerakhir;
  /** Panel yang baru menggantikan tab lain, sehingga tampil tanpa animasi buka. */
  diganti: string | null;
  siapkan: (area: Area, idCatatan: string[]) => void;
  aturUlang: (area: Area, idCatatan: string[]) => void;
  ubah: (id: string, patch: Partial<StatusWidget>) => void;
  /**
   * Tab lain di grup yang sama ditutup dan tempatnya diteruskan. Tanpa area, panel dibuka di
   * tempat tersimpannya walau bertumpuk. `hindari`: widget yang sebaiknya tidak tertutup.
   */
  buka: (id: string, area: Area | null, hindari?: Kotak[]) => void;
  /** Mengembalikan fungsi pembatal, atau null bila layar terlalu kecil. */
  rapikan: (area: Area, sela?: { id: string; hindari: Kotak[] }) => (() => void) | null;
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

/** Panel yang ukuran bawaannya berubah sejak tata letak versi `versi`. */
function ukuranBerubah(versi: number): IdWidget[] {
  const daftar: IdWidget[] = ['pomodoro', 'statistik', 'musik', 'latar'];
  if (versi < 5) daftar.push('kalender', 'tugas', 'jurnal');
  if (versi < 4) daftar.push('komputer', 'token', 'github');
  return daftar;
}

export const useTataLetak = create<StoreTataLetak>()(
  persist(
    (set, get) => ({
      widget: {},
      zTertinggi: 10,
      tab: {},
      diganti: null,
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
        set(() => ({ ...hitungTataLetakDefault(lebar, tinggi, idCatatan, dok), tab: {} })),
      ubah: (id, patch) =>
        set((s) =>
          s.widget[id] ? { widget: { ...s.widget, [id]: terapkan(s.widget[id], patch) } } : s,
        ),
      buka: (id, area, hindari) =>
        set((s) => {
          if (!s.widget[id]) return s;
          const widget = { ...s.widget };
          const { terlihat } = widget[id];
          const grup = grupDari(id);
          const lain = grup && !terlihat ? tabTampil(widget, grup) : undefined;
          if (grup && !terlihat) {
            const asal = lain ?? s.tab[grup.id];
            if (asal && asal !== id && widget[asal])
              widget[id] = ikutiTempat(widget, id as IdWidget, asal);
            if (lain) widget[lain] = terapkan(widget[lain], { terlihat: false });
          }
          widget[id] = terapkan(widget[id], { terlihat: true, diciutkan: false });
          if (!terlihat && !lain && area)
            widget[id].sementara = tempatSaatDibuka(widget, id, area, hindari);
          return {
            ...bawaKeDepan({ widget, zTertinggi: s.zTertinggi }, id),
            tab: grup ? { ...s.tab, [grup.id]: id as IdWidget } : s.tab,
            diganti: lain ? id : null,
          };
        }),
      rapikan: (area, sela) => {
        const { widget } = get();
        const tempat = rapikanPanel(widget, area, sela);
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
      version: 6,
      storage: createJSONStorage(() => penyimpananAman),
      migrate: (state, versi) => {
        const lama = state as StoreTataLetak;
        if (versi >= 6) return lama;
        if (versi >= 2) {
          const isi = { widget: lama.widget ?? {}, zTertinggi: lama.zTertinggi };
          const satu = versi === 2 ? satukanGrup(isi) : isi;
          return {
            ...lama,
            ...satu,
            widget: pakaiUkuranBawaan(satu.widget, ukuranBerubah(versi)),
          };
        }
        // Tata letak v1 dibuat untuk panel lama yang selalu terbuka; hanya catatan yang dibawa.
        const widget = Object.fromEntries(
          Object.entries(lama.widget ?? {}).filter(([id]) => id.startsWith('catatan:')),
        );
        return { ...lama, widget };
      },
      partialize: (s) =>
        ({ widget: s.widget, zTertinggi: s.zTertinggi, tab: s.tab }) as StoreTataLetak,
    },
  ),
);
