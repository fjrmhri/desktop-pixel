import type { IdWidget } from '@/tipe';
import {
  JARAK,
  MARGIN,
  TINGGI_CIUT,
  UKURAN_WIDGET,
  jepit,
  kePiksel,
  keRelatif,
  type AreaPanel,
  type StatusWidget,
  type TempatSementara,
} from './tataLetak';

export type Area = Pick<AreaPanel, 'lebar' | 'tinggi' | 'dok'>;

export interface Kotak {
  x: number;
  y: number;
  lebar: number;
  tinggi: number;
}

interface Titik {
  x: number;
  y: number;
}

const LANGKAH_TINGGI = 20;
const TINGKAT_SUSUT = [0, 0.25, 0.5, 0.75, 1];

function batasUkuran(id: string) {
  return UKURAN_WIDGET[id.startsWith('catatan:') ? 'catatan' : (id as IdWidget)];
}

/** Status yang tampil: tempat sementara menutupi tempat yang disimpan pengguna. */
export function statusTampil(s: StatusWidget): StatusWidget {
  return s.sementara ? { ...s, ...s.sementara } : s;
}

export function kotakPanel(id: string, status: StatusWidget, area: Area): Kotak {
  const s = statusTampil(status);
  const tinggi = s.tinggi ?? batasUkuran(id).tinggi;
  // Jam tidak punya bilah sehingga tidak pernah tampil ciut.
  const ciut = s.diciutkan && id !== 'jam';
  const dasar = kePiksel(s, area.lebar, area.tinggi);
  const p = jepit(dasar.x, dasar.y, s.lebar, tinggi, ciut, area.lebar, area.tinggi, area.dok);
  return { ...p, lebar: s.lebar, tinggi: ciut ? TINGGI_CIUT : tinggi };
}

export function bertumpuk(a: Kotak, b: Kotak, jarak = 0): boolean {
  return (
    a.x < b.x + b.lebar + jarak &&
    b.x < a.x + a.lebar + jarak &&
    a.y < b.y + b.tinggi + jarak &&
    b.y < a.y + a.tinggi + jarak
  );
}

/**
 * `asal` bila kosong, atau tempat kosong terdekat yang sejajar dengan tepi layar atau panel lain.
 * Sisi kiri panel lain baru dicoba terakhir agar sisa ruang tidak terpecah menjadi celah sempit.
 */
export function cariTempat(
  { lebar, tinggi }: { lebar: number; tinggi: number },
  asal: Titik,
  terisi: Kotak[],
  area: Area,
): Titik | null {
  const bebas = !terisi.some((k) => bertumpuk({ ...asal, lebar, tinggi }, k));
  if (bebas && asal.y + tinggi <= area.tinggi - area.dok) return { x: asal.x, y: asal.y };
  return (
    cariCelah({ lebar, tinggi }, asal, terisi, area, false) ??
    cariCelah({ lebar, tinggi }, asal, terisi, area, true)
  );
}

function cariCelah(
  { lebar, tinggi }: { lebar: number; tinggi: number },
  asal: Titik,
  terisi: Kotak[],
  area: Area,
  sisiKiri: boolean,
): Titik | null {
  const maksX = area.lebar - MARGIN - lebar;
  const maksY = area.tinggi - area.dok - tinggi;
  const xs = [asal.x, MARGIN, maksX];
  const ys = [asal.y, MARGIN, maksY];
  for (const k of terisi) {
    xs.push(k.x, k.x + k.lebar + JARAK);
    if (sisiKiri) xs.push(k.x - JARAK - lebar);
    ys.push(k.y, k.y + k.tinggi + JARAK, k.y - JARAK - tinggi);
  }
  let terbaik: Titik | null = null;
  let terdekat = Infinity;
  for (const x of new Set(xs)) {
    if (x < MARGIN || x > maksX) continue;
    for (const y of new Set(ys)) {
      if (y < MARGIN || y > maksY) continue;
      const jauh = Math.hypot(x - asal.x, y - asal.y);
      if (jauh >= terdekat) continue;
      if (terisi.some((k) => bertumpuk({ x, y, lebar, tinggi }, k, JARAK))) continue;
      terbaik = { x, y };
      terdekat = jauh;
    }
  }
  return terbaik;
}

/**
 * Tempat untuk panel yang baru dibuka. Hasilnya undefined bila tempat tersimpan masih kosong,
 * atau bila layar sudah penuh sehingga panel tetap dibuka di tempat tersimpannya.
 * `hindari` berisi widget yang sebaiknya tidak tertutup, dari yang terpenting; yang paling akhir
 * dikorbankan lebih dulu bila ruangnya kurang.
 */
export function tempatSaatDibuka(
  widget: Record<string, StatusWidget>,
  id: string,
  area: Area,
  hindari: Kotak[] = [],
): TempatSementara | undefined {
  const s: StatusWidget = { ...widget[id], diciutkan: false, sementara: undefined };
  const asal = kotakPanel(id, s, area);
  const terisi = Object.entries(widget)
    .filter(([lain, w]) => lain !== id && w.terlihat)
    .map(([lain, w]) => kotakPanel(lain, w, area));
  if (![...terisi, ...hindari].some((k) => bertumpuk(asal, k))) return undefined;

  const u = batasUkuran(id);
  const minTinggi = Math.min(u.minTinggi, asal.tinggi);
  for (let n = hindari.length; n >= 0; n--) {
    const halangan = [...terisi, ...hindari.slice(0, n)];
    for (const lebar of new Set([asal.lebar, Math.min(asal.lebar, u.lebar)])) {
      for (let t = asal.tinggi; ; t = Math.max(minTinggi, t - LANGKAH_TINGGI)) {
        const p = cariTempat({ lebar, tinggi: t }, asal, halangan, area);
        if (p) return { ...keRelatif(p.x, p.y, area.lebar, area.tinggi), lebar, tinggi: t };
        if (t <= minTinggi) break;
      }
    }
  }
  return undefined;
}

export function adaYangMenumpuk(
  widget: Record<string, StatusWidget>,
  id: string,
  area: Area,
): boolean {
  const kotak = kotakPanel(id, widget[id], area);
  return Object.entries(widget).some(
    ([lain, s]) => lain !== id && s.terlihat && bertumpuk(kotak, kotakPanel(lain, s, area)),
  );
}

/**
 * Menyusun semua panel terbuka tanpa bertumpuk. Bila tidak muat, panel dipendekkan dulu, lalu
 * panel yang paling lama tidak disentuh diciutkan. Null berarti layar terlalu kecil.
 * `sela` berisi widget yang sebaiknya tidak tertutup oleh panel `sela.id`.
 */
export function rapikanPanel(
  widget: Record<string, StatusWidget>,
  area: Area,
  sela?: { id: string; hindari: Kotak[] },
): Record<string, TempatSementara> | null {
  const panel = Object.entries(widget)
    .filter(([, s]) => s.terlihat)
    .sort((a, b) => a[1].z - b[1].z)
    .map(([id, s]) => {
      const u = batasUkuran(id);
      const tinggi = s.tinggi ?? u.tinggi;
      return {
        id,
        asal: kotakPanel(id, { ...s, sementara: undefined }, area),
        lebar: Math.min(s.lebar, u.lebar),
        tinggi,
        // Isi jam terpotong bila dipendekkan.
        minTinggi: id === 'jam' ? tinggi : Math.min(u.minTinggi, tinggi),
        ciut: s.diciutkan && id !== 'jam',
      };
    });
  const bisaCiut = panel.filter((p) => p.id !== 'jam' && !p.ciut);

  for (let jumlahCiut = 0; jumlahCiut <= bisaCiut.length; jumlahCiut++) {
    const diciutkan = new Set(bisaCiut.slice(0, jumlahCiut).map((p) => p.id));
    for (const susut of TINGKAT_SUSUT) {
      const ukuran = panel.map((p) => {
        const ciut = p.ciut || diciutkan.has(p.id);
        const penuh = Math.round(p.tinggi - susut * (p.tinggi - p.minTinggi));
        return { ...p, ciut, penuh, tampil: ciut ? TINGGI_CIUT : penuh };
      });
      const kotak = ukuran.map((p) => ({ ...p.asal, lebar: p.lebar, tinggi: p.tampil }));
      const bentrok = new Set(
        ukuran
          .filter((_, i) => kotak.some((k, j) => i !== j && bertumpuk(kotak[i], k)))
          .map((p) => p.id),
      );
      // Jam dan panel yang tidak bentrok menempati tempatnya dulu, lalu panel tertinggi.
      const giliran = (p: (typeof ukuran)[number]) =>
        p.id === 'jam' ? 0 : bentrok.has(p.id) ? 2 : 1;
      ukuran.sort((a, b) => giliran(a) - giliran(b) || b.tampil - a.tampil);
      const percobaan = Array.from({ length: (sela?.hindari.length ?? 0) + 1 }, (_, i) =>
        sela?.hindari.slice(0, sela.hindari.length - i),
      ).flatMap((hindari) => [false, true].map((rapat) => ({ hindari: hindari ?? [], rapat })));
      for (const { hindari, rapat } of percobaan) {
        const terisi: Kotak[] = [];
        const hasil: Record<string, TempatSementara> = {};
        for (const p of ukuran) {
          const besar = { lebar: p.lebar, tinggi: p.tampil };
          const asal = rapat && p.id !== 'jam' ? { x: MARGIN, y: MARGIN } : p.asal;
          const halangan = p.id === sela?.id ? [...terisi, ...hindari] : terisi;
          const t = cariTempat(besar, asal, halangan, area);
          if (!t) break;
          terisi.push({ ...t, ...besar });
          hasil[p.id] = {
            ...keRelatif(t.x, t.y, area.lebar, area.tinggi),
            lebar: p.lebar,
            tinggi: p.penuh,
            diciutkan: p.ciut,
          };
        }
        if (terisi.length === ukuran.length) return hasil;
      }
    }
  }
  return null;
}
