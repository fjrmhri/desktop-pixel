import type { NamaIkon } from '@/komponen/ui/Ikon';
import type { IdWidget } from '@/tipe';
import {
  UKURAN_WIDGET,
  type StatusWidget,
  type TataLetak,
  type TempatSementara,
} from './tataLetak';

export type IdGrup = 'harian' | 'fokus' | 'suasana' | 'pantau';

export interface Grup {
  id: IdGrup;
  label: string;
  ikon: NamaIkon;
  /** Panel yang berbagi satu tempat; hanya satu yang tampil pada satu waktu. */
  tab: { id: IdWidget; label: string }[];
  /** Tinggi ikut diteruskan saat tab diganti, sehingga ukuran panel tidak berubah. */
  samaTinggi?: boolean;
}

export const DAFTAR_GRUP: Grup[] = [
  {
    id: 'harian',
    label: 'Harian',
    ikon: 'kalender',
    tab: [
      { id: 'kalender', label: 'Kalender' },
      { id: 'tugas', label: 'Tugas' },
      { id: 'jurnal', label: 'Jurnal' },
    ],
  },
  {
    id: 'fokus',
    label: 'Fokus',
    ikon: 'timer',
    tab: [
      { id: 'pomodoro', label: 'Timer' },
      { id: 'statistik', label: 'Statistik' },
    ],
  },
  {
    id: 'suasana',
    label: 'Suasana',
    ikon: 'musik',
    tab: [
      { id: 'musik', label: 'Musik' },
      { id: 'latar', label: 'Latar' },
    ],
  },
  {
    id: 'pantau',
    label: 'Pantau',
    ikon: 'komputer',
    samaTinggi: true,
    tab: [
      { id: 'komputer', label: 'Komputer' },
      { id: 'token', label: 'Token' },
      { id: 'github', label: 'GitHub' },
    ],
  },
];

/** Tab yang terakhir dibuka di tiap grup. */
export type TabTerakhir = Partial<Record<IdGrup, IdWidget>>;

type DaftarStatus = Record<string, StatusWidget>;

export function grupDari(id: string): Grup | undefined {
  return DAFTAR_GRUP.find((g) => g.tab.some((t) => t.id === id));
}

export function tabTampil(widget: DaftarStatus, grup: Grup): IdWidget | undefined {
  return grup.tab.find((t) => widget[t.id]?.terlihat)?.id;
}

const batasi = (n: number, min: number, maks: number) => Math.min(Math.max(n, min), maks);

/** Panel `id` menempati tempat dan lebar panel lain di grupnya; tingginya sendiri kecuali `samaTinggi`. */
export function ikutiTempat(widget: DaftarStatus, id: IdWidget, asal: IdWidget): StatusWidget {
  const { xRel, yRel, lebar, tinggi, sementara } = widget[asal];
  const { minLebar, maksLebar } = UKURAN_WIDGET[id];
  const samaTinggi = grupDari(id)?.samaTinggi;
  const status: StatusWidget = {
    ...widget[id],
    xRel,
    yRel,
    lebar: batasi(lebar, minLebar, maksLebar),
  };
  if (samaTinggi) status.tinggi = tinggi;
  delete status.sementara;
  if (sementara?.xRel !== undefined && sementara.yRel !== undefined) {
    const tempat: TempatSementara = { xRel: sementara.xRel, yRel: sementara.yRel };
    if (sementara.lebar !== undefined) tempat.lebar = batasi(sementara.lebar, minLebar, maksLebar);
    if (samaTinggi && sementara.tinggi !== undefined) tempat.tinggi = sementara.tinggi;
    status.sementara = tempat;
  }
  return status;
}

/**
 * Tata letak v2 bisa menampilkan beberapa panel dari grup yang sama. Yang terakhir disentuh tetap
 * tampil, sisanya ditutup tanpa kehilangan tempatnya. Tinggi dinaikkan ke batas minimum terbaru.
 */
export function satukanGrup(lama: TataLetak): TataLetak & { tab: TabTerakhir } {
  const widget = { ...lama.widget };
  for (const [id, { minTinggi }] of Object.entries(UKURAN_WIDGET)) {
    const tinggi = widget[id]?.tinggi;
    if (tinggi && tinggi < minTinggi) widget[id] = { ...widget[id], tinggi: minTinggi };
  }
  const tab: TabTerakhir = {};
  for (const grup of DAFTAR_GRUP) {
    const terbuka = grup.tab
      .map((t) => t.id)
      .filter((id) => widget[id]?.terlihat)
      .sort((a, b) => widget[b].z - widget[a].z);
    if (!terbuka.length) continue;
    tab[grup.id] = terbuka[0];
    for (const id of terbuka.slice(1)) {
      widget[id] = { ...widget[id], terlihat: false };
      delete widget[id].sementara;
    }
  }
  return { widget, zTertinggi: lama.zTertinggi, tab };
}

/**
 * Tata letak v3 menyimpan tinggi berbeda untuk tiap tab Pantau. Panelnya ditutup sekali agar saat
 * dibuka lagi tempatnya dicari ulang dengan ukuran baru.
 */
export function samakanTinggi(lama: DaftarStatus): DaftarStatus {
  const widget = { ...lama };
  for (const { id } of DAFTAR_GRUP.filter((g) => g.samaTinggi).flatMap((g) => g.tab)) {
    if (!widget[id]) continue;
    widget[id] = { ...widget[id], tinggi: UKURAN_WIDGET[id].tinggi, terlihat: false };
    delete widget[id].sementara;
  }
  return widget;
}
