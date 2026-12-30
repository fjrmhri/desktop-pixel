import type { IdWidget } from '@/tipe';

export const MARGIN = 32;
export const JARAK = 12;
export const TINGGI_DOK = 100;
export const LEBAR_DOK = 104;
/** Jarak panel dan dok samping dari taskbar atau tepi bawah layar. */
export const JARAK_BAWAH = 24;
export const TINGGI_CIUT = 56;
export const Z_AWAL = 10;
export const Z_MAKS = 900;
export const LEBAR_RINGKAS = 900;

export type PosisiDok = 'kanan' | 'atas' | 'bawah';
export type JarakTaskbar = 'otomatis' | '0' | '48' | '72' | '96';

export interface AreaPanel {
  /** Jarak area panel dari tepi atas layar. */
  atas: number;
  /** Lebar area tanpa dok samping. */
  lebar: number;
  /** Tinggi area tanpa taskbar dan jarak bawah, tetapi termasuk dok atas atau bawah. */
  tinggi: number;
  /** Bagian dari `tinggi` yang dipakai dok. */
  dok: number;
  posisiDok: PosisiDok;
  taskbar: number;
}

/**
 * Wallpaper menutupi seluruh monitor sehingga bagian bawahnya berada di balik taskbar.
 * Jendela browser biasa lebih pendek daripada layar dan tidak perlu jarak.
 */
export function hitungArea(
  jendela: { lebar: number; tinggi: number },
  layar: { height: number; availHeight: number },
  pilihan: PosisiDok,
  jarak: JarakTaskbar,
): AreaPanel {
  // Layar sempit tidak punya ruang untuk dok samping.
  const posisiDok = pilihan === 'kanan' && jendela.lebar < LEBAR_RINGKAS ? 'bawah' : pilihan;
  const samping = posisiDok === 'kanan';
  const tertutup = jendela.tinggi >= layar.height - 2 ? layar.height - layar.availHeight : 0;
  const diminta = jarak === 'otomatis' ? tertutup : Number(jarak);
  const taskbar = Math.min(Math.max(0, diminta || 0), Math.round(jendela.tinggi * 0.2));
  return {
    atas: posisiDok === 'atas' ? TINGGI_DOK : 0,
    lebar: jendela.lebar - (samping ? LEBAR_DOK : 0),
    // Dok bawah sudah memberi jarak sendiri lewat TINGGI_DOK.
    tinggi: jendela.tinggi - taskbar - (posisiDok === 'bawah' ? 0 : JARAK_BAWAH),
    dok: samping ? 0 : TINGGI_DOK,
    posisiDok,
    taskbar,
  };
}

export interface UkuranWidget {
  lebar: number;
  tinggi: number;
  dapatDiubahUkuran: boolean;
  minLebar: number;
  minTinggi: number;
  maksLebar: number;
  maksTinggi: number;
}

export const UKURAN_WIDGET: Record<IdWidget | 'catatan', UkuranWidget> = {
  jam: {
    lebar: 360,
    tinggi: 210,
    dapatDiubahUkuran: true,
    minLebar: 260,
    minTinggi: 150,
    maksLebar: 480,
    maksTinggi: 260,
  },
  kalender: {
    lebar: 340,
    tinggi: 500,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 400,
    maksLebar: 480,
    maksTinggi: 640,
  },
  tugas: {
    lebar: 340,
    tinggi: 340,
    dapatDiubahUkuran: true,
    minLebar: 260,
    minTinggi: 200,
    maksLebar: 520,
    maksTinggi: 640,
  },
  pomodoro: {
    lebar: 340,
    tinggi: 320,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 290,
    maksLebar: 460,
    maksTinggi: 400,
  },
  jurnal: {
    lebar: 340,
    tinggi: 336,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 300,
    maksLebar: 560,
    maksTinggi: 640,
  },
  musik: {
    lebar: 340,
    tinggi: 264,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 250,
    maksLebar: 480,
    maksTinggi: 340,
  },
  github: {
    lebar: 340,
    tinggi: 400,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 300,
    maksLebar: 520,
    maksTinggi: 640,
  },
  token: {
    lebar: 340,
    tinggi: 490,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 300,
    maksLebar: 520,
    maksTinggi: 640,
  },
  statistik: {
    lebar: 340,
    tinggi: 440,
    dapatDiubahUkuran: true,
    minLebar: 300,
    minTinggi: 400,
    maksLebar: 560,
    maksTinggi: 600,
  },
  komputer: {
    lebar: 340,
    tinggi: 300,
    dapatDiubahUkuran: true,
    minLebar: 280,
    minTinggi: 280,
    maksLebar: 480,
    maksTinggi: 380,
  },
  catatan: {
    lebar: 220,
    tinggi: 180,
    dapatDiubahUkuran: true,
    minLebar: 160,
    minTinggi: 120,
    maksLebar: 360,
    maksTinggi: 360,
  },
};

export interface StatusWidget {
  xRel: number;
  yRel: number;
  lebar: number;
  tinggi: number | null;
  terlihat: boolean;
  diciutkan: boolean;
  z: number;
  /** Dipakai selama panel terbuka agar tidak bertumpuk; hilang saat panel ditutup. */
  sementara?: TempatSementara;
}

export type TempatSementara = Partial<
  Pick<StatusWidget, 'xRel' | 'yRel' | 'lebar' | 'tinggi' | 'diciutkan'>
>;

export interface TataLetak {
  widget: Record<string, StatusWidget>;
  zTertinggi: number;
}

export const URUTAN_KOLOM_KIRI: IdWidget[] = [
  'jam',
  'kalender',
  'tugas',
  'github',
  'token',
  'statistik',
];
export const URUTAN_KOLOM_KANAN: IdWidget[] = ['pomodoro', 'jurnal', 'musik', 'komputer'];
export const URUTAN_RINGKAS: (IdWidget | 'catatan')[] = [
  'jam',
  'pomodoro',
  'musik',
  'tugas',
  'kalender',
  'jurnal',
  'github',
  'token',
  'statistik',
  'komputer',
  'catatan',
];

export function keRelatif(x: number, y: number, lw: number, lt: number) {
  return { xRel: x / lw, yRel: y / lt };
}

export function kePiksel(s: Pick<StatusWidget, 'xRel' | 'yRel'>, lw: number, lt: number) {
  return { x: Math.round(s.xRel * lw), y: Math.round(s.yRel * lt) };
}

export function jepit(
  x: number,
  y: number,
  lebar: number,
  tinggi: number,
  diciutkan: boolean,
  lw: number,
  lt: number,
  dok = TINGGI_DOK,
) {
  const t = diciutkan ? TINGGI_CIUT : tinggi;
  const areaY = lt - dok;
  const maksX = Math.max(0, lw - lebar);
  const maksY = Math.max(0, t <= areaY ? areaY - t : areaY - TINGGI_CIUT);
  return {
    x: Math.min(Math.max(0, x), maksX),
    y: Math.min(Math.max(0, y), maksY),
  };
}

function buatStatus(
  x: number,
  y: number,
  lebar: number,
  tinggi: number,
  lw: number,
  lt: number,
  z: number,
  terlihat = true,
): StatusWidget {
  return { ...keRelatif(x, y, lw, lt), lebar, tinggi, terlihat, diciutkan: false, z };
}

/** Hanya jam yang tampil sejak awal; panel lain punya tempat sendiri dan dibuka lewat dok. */
export function hitungTataLetakDefault(
  lw: number,
  lt: number,
  idCatatan: string[] = [],
  dok = TINGGI_DOK,
): TataLetak {
  const widget: Record<string, StatusWidget> = {};
  const batasBawah = lt - dok;
  let z = Z_AWAL;

  const susun = (urutan: IdWidget[], kolom: { x: number; y: number }[]) => {
    let k = 0;
    let { x, y } = kolom[0];
    for (const id of urutan) {
      const u = UKURAN_WIDGET[id];
      if (k < kolom.length - 1 && y + u.tinggi > batasBawah) {
        ({ x, y } = kolom[++k]);
        if (y + u.tinggi > batasBawah) y = MARGIN;
      }
      const aman = jepit(x, y, u.lebar, u.tinggi, false, lw, lt, dok);
      widget[id] = buatStatus(aman.x, aman.y, u.lebar, u.tinggi, lw, lt, z++, id === 'jam');
      y += u.tinggi + JARAK;
    }
  };

  const xKanan = lw - MARGIN - 340;
  const x1 = Math.min(Math.round(0.62 * lw), xKanan - JARAK - 250);
  const kiri = [MARGIN, MARGIN + 360 + JARAK].map((x) => ({ x, y: MARGIN }));
  // Kolom ketiga hanya dipakai bila tidak menutupi catatan.
  const xKiri3 = kiri[1].x + 340 + JARAK;
  if (xKiri3 + 340 <= x1) kiri.push({ x: xKiri3, y: MARGIN });
  susun(URUTAN_KOLOM_KIRI, kiri);
  // Kolom kanan kedua dimulai di bawah dua catatan pertama.
  susun(URUTAN_KOLOM_KANAN, [
    { x: xKanan, y: MARGIN },
    { x: xKanan - 348, y: MARGIN + 384 },
  ]);

  idCatatan.forEach((id, i) => {
    const u = UKURAN_WIDGET.catatan;
    let x = x1;
    let y = MARGIN;
    const tinggi = u.tinggi;
    if (i >= 1) {
      x = x1 + 30 + (i - 1) * 24;
      y = MARGIN + 192 + (i - 1) * 24;
    }
    ({ x, y } = jepit(x, y, u.lebar, tinggi, false, lw, lt, dok));
    widget[`catatan:${id}`] = buatStatus(x, y, u.lebar, tinggi, lw, lt, z++);
  });

  return { widget, zTertinggi: z - 1 };
}

export function nomoriUlangZ(widget: Record<string, StatusWidget>): {
  widget: Record<string, StatusWidget>;
  zTertinggi: number;
} {
  const urut = Object.entries(widget).sort((a, b) => a[1].z - b[1].z);
  const hasil: Record<string, StatusWidget> = {};
  urut.forEach(([id, s], i) => {
    hasil[id] = { ...s, z: Z_AWAL + i };
  });
  return { widget: hasil, zTertinggi: Z_AWAL + urut.length };
}

export function bawaKeDepan(tata: TataLetak, id: string): TataLetak {
  const s = tata.widget[id];
  if (!s) return tata;
  if (s.z === tata.zTertinggi && tata.zTertinggi <= Z_MAKS) return tata;
  let z = tata.zTertinggi + 1;
  let widget = { ...tata.widget, [id]: { ...s, z } };
  let zTertinggi = z;
  if (zTertinggi > Z_MAKS) {
    const nomor = nomoriUlangZ(widget);
    widget = nomor.widget;
    zTertinggi = nomor.zTertinggi;
    z = zTertinggi;
    widget[id] = { ...widget[id], z };
  }
  return { widget, zTertinggi };
}
