import type { FaseWaktu, KategoriCuaca, KeadaanAdegan } from '@/tipe';
import { buatAcak, bulat, rentang } from '../acak';
import { buatKanvas, campur, cakram, gelapkan, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import type { Konteks } from './konteks';

type Tiga = [string, string, string];

export const WARNA_LANGIT: Record<FaseWaktu, Record<KategoriCuaca, Tiga>> = {
  pagi: {
    cerah: ['#5E9CC4', '#A9D3E3', '#F2D6A2'],
    berawan: ['#6F838D', '#9FB3BF', '#C9CFC8'],
    hujan: ['#4C5F6E', '#6F838D', '#8C9AA3'],
    badai: ['#2E3B4A', '#445267', '#5A646A'],
  },
  siang: {
    cerah: ['#4A8DC2', '#7FB8DB', '#BFE3EE'],
    berawan: ['#7E9EA9', '#A9BCC4', '#CDD8DC'],
    hujan: ['#546A7A', '#6F838D', '#899AA4'],
    badai: ['#303A5C', '#445267', '#546A7A'],
  },
  sore: {
    cerah: ['#4A3A6B', '#C2607A', '#F2A65A'],
    berawan: ['#524455', '#8C6A7A', '#C9927A'],
    hujan: ['#3A3550', '#5E4E66', '#7E6A78'],
    badai: ['#2C243E', '#3E3550', '#524455'],
  },
  malam: {
    cerah: ['#110F17', '#191A35', '#283E5D'],
    berawan: ['#151429', '#1D3156', '#305169'],
    hujan: ['#131221', '#1B2D48', '#283E5D'],
    badai: ['#110F17', '#18273B', '#203D63'],
  },
};

const MATAHARI: Record<'pagi' | 'siang' | 'sore', [number, number]> = {
  pagi: [180, 60],
  siang: [250, 38],
  sore: [310, 96],
};

function warnaPada(c: Tiga, t: number): string {
  return t < 0.5 ? campur(c[0], c[1], t * 2) : campur(c[1], c[2], (t - 0.5) * 2);
}

function renderLangit(c: Tiga): HTMLCanvasElement {
  const { kaca } = MANIFEST.jendela;
  const [kanvas, ctx] = buatKanvas(kaca.w, kaca.h);
  const pita = 6;
  const batas = Array.from({ length: pita + 1 }, (_, i) => Math.round((i * kaca.h) / pita));
  const warna = Array.from({ length: pita }, (_, i) => warnaPada(c, (i + 0.5) / pita));
  for (let i = 0; i < pita; i++) kotak(ctx, 0, batas[i], kaca.w, batas[i + 1] - batas[i], warna[i]);
  for (let i = 0; i < pita - 1; i++) {
    const yb = batas[i + 1];
    for (let x = 0; x < kaca.w; x++) {
      if (x % 2 === 0) kotak(ctx, x, yb - 1, 1, 1, warna[i + 1]);
      else kotak(ctx, x, yb, 1, 1, warna[i]);
    }
  }
  return kanvas;
}

interface Bintang {
  x: number;
  y: number;
  fase: number;
  kecepatan: number;
}

interface Awan {
  x: number;
  y: number;
  lebar: number;
  kecepatan: number;
  baris: [number, number, number, 0 | 1][];
  sorot: [number, number][];
}

function buatAwan(acak: ReturnType<typeof buatAcak>): Awan {
  const lebar = bulat(acak, 26, 52);
  const tinggi = bulat(acak, 11, 17);
  const mask: boolean[][] = Array.from({ length: tinggi }, () => Array<boolean>(lebar).fill(false));
  const jumlah = bulat(acak, 3, 5);
  for (let i = 0; i < jumlah; i++) {
    const r = rentang(acak, tinggi * 0.35, tinggi * 0.62);
    const cx = r + (i * (lebar - 2 * r)) / Math.max(1, jumlah - 1) + rentang(acak, -2, 2);
    const cy = tinggi - r - rentang(acak, 0, tinggi * 0.25);
    for (let y = 0; y < tinggi; y++) {
      for (let x = 0; x < lebar; x++) {
        const dx = (x + 0.5 - cx) / (r * 1.25);
        const dy = (y + 0.5 - cy) / r;
        if (dx * dx + dy * dy <= 1) mask[y][x] = true;
      }
    }
  }
  const baris: Awan['baris'] = [];
  for (let y = 0; y < tinggi; y++) {
    let x = 0;
    while (x < lebar) {
      if (!mask[y][x]) {
        x++;
        continue;
      }
      let n = 1;
      while (x + n < lebar && mask[y][x + n]) n++;
      baris.push([x, y, n, y > tinggi * 0.62 ? 1 : 0]);
      x += n;
    }
  }
  const sorot: [number, number][] = [];
  for (let x = 1; x < lebar - 1; x++) {
    const y = mask.findIndex((r) => r[x]);
    if (y >= 0 && y < tinggi * 0.5) sorot.push([x, y]);
  }
  return {
    sorot,
    x: rentang(acak, MANIFEST.jendela.kaca.x, MANIFEST.jendela.kaca.x + MANIFEST.jendela.kaca.w),
    y: rentang(acak, MANIFEST.jendela.kaca.y + 4, MANIFEST.jendela.kaca.y + 56),
    lebar,
    kecepatan: rentang(acak, 2, 4),
    baris,
  };
}

function jumlahAwan(k: KeadaanAdegan): number {
  if (k.kategori === 'cerah') return k.fase === 'malam' ? 0 : 2;
  if (k.kategori === 'berawan') return k.intensitas === 'ringan' ? 4 : 6;
  return 8;
}

function warnaAwan(k: KeadaanAdegan): [string, string] {
  const tengah = WARNA_LANGIT[k.fase][k.kategori][1];
  let terang: string;
  let bayang: string;
  if (k.fase === 'siang') {
    terang = '#DCE6EA';
    bayang = '#9FB3BF';
  } else if (k.fase === 'malam') {
    terang = '#283E5D';
    bayang = '#1D3156';
  } else {
    terang = campur('#DCE6EA', tengah, 0.5);
    bayang = campur('#9FB3BF', tengah, 0.5);
  }
  if (k.kategori === 'hujan') return [gelapkan(terang, 0.7), gelapkan(bayang, 0.7)];
  if (k.kategori === 'badai') return [gelapkan(terang, 0.55), gelapkan(bayang, 0.55)];
  return [terang, bayang];
}

export function buatLangit() {
  const cache = new Map<string, HTMLCanvasElement>();
  const bintang: Bintang[] = (() => {
    const acak = buatAcak(7);
    return Array.from({ length: 40 }, () => ({
      x: bulat(
        acak,
        MANIFEST.jendela.kaca.x + 2,
        MANIFEST.jendela.kaca.x + MANIFEST.jendela.kaca.w - 3,
      ),
      y: bulat(acak, 28, 100),
      fase: rentang(acak, 0, Math.PI * 2),
      kecepatan: rentang(acak, 1, 3),
    }));
  })();
  const awan = (() => {
    const acak = buatAcak(2026);
    return Array.from({ length: 8 }, () => buatAwan(acak));
  })();

  return {
    perbarui({ dt, gerak }: Konteks) {
      if (!gerak) return;
      const { kaca } = MANIFEST.jendela;
      for (const a of awan) {
        a.x += a.kecepatan * dt;
        if (a.x > kaca.x + kaca.w) a.x = kaca.x - a.lebar;
      }
    },

    gambarLangit(ctx: Ctx, k: KeadaanAdegan) {
      const { kaca } = MANIFEST.jendela;
      const kunci = `${k.fase}:${k.kategori}`;
      let kanvas = cache.get(kunci);
      if (!kanvas) {
        kanvas = renderLangit(WARNA_LANGIT[k.fase][k.kategori]);
        cache.set(kunci, kanvas);
      }
      ctx.drawImage(kanvas, kaca.x, kaca.y);
    },

    gambarBenda(ctx: Ctx, { k, t }: Konteks) {
      if (k.fase !== 'malam' && k.kategori === 'cerah' && !k.kabut) {
        const [x, y] = MATAHARI[k.fase];
        ctx.save();
        ctx.globalAlpha = 0.12;
        cakram(ctx, x, y, 14, '#F7E3A1');
        ctx.globalAlpha = 0.25;
        cakram(ctx, x, y, 10, '#F7E3A1');
        ctx.restore();
        cakram(ctx, x, y, 7, '#F7E3A1');
      }
      if (k.fase === 'malam' && (k.kategori === 'cerah' || k.kategori === 'berawan')) {
        const jumlah = k.kategori === 'cerah' ? 40 : 8;
        ctx.save();
        for (let i = 0; i < jumlah; i++) {
          const b = bintang[i];
          ctx.globalAlpha = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * b.kecepatan + b.fase));
          kotak(ctx, b.x, b.y, 1, 1, '#F0E6CF');
          if (i % 9 === 0) {
            ctx.globalAlpha *= 0.5;
            kotak(ctx, b.x - 1, b.y, 3, 1, '#F0E6CF');
            kotak(ctx, b.x, b.y - 1, 1, 3, '#F0E6CF');
          }
        }
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.12;
        cakram(ctx, 300, 44, 9, '#F0CB87');
        ctx.restore();
        cakram(ctx, 300, 44, 6, '#F0CB87');
        kotak(ctx, 296, 46, 2, 1, '#D0A24E');
        kotak(ctx, 298, 48, 1, 1, '#D0A24E');
        kotak(ctx, 296, 42, 1, 1, '#D0A24E');
        cakram(ctx, 303, 42, 5, WARNA_LANGIT.malam[k.kategori][1]);
      }
    },

    gambarAwan(ctx: Ctx, { k }: Konteks) {
      const jumlah = jumlahAwan(k);
      if (jumlah === 0) return;
      const [terang, bayang] = warnaAwan(k);
      const sorot = campur(terang, k.fase === 'malam' ? '#7E9EA9' : '#FFFFFF', 0.35);
      for (let i = 0; i < jumlah; i++) {
        const a = awan[i];
        const x0 = Math.round(a.x);
        const y0 = Math.round(a.y);
        for (const [x, y, n, tone] of a.baris)
          kotak(ctx, x0 + x, y0 + y, n, 1, tone ? bayang : terang);
        for (const [x, y] of a.sorot) kotak(ctx, x0 + x, y0 + y, 1, 1, sorot);
      }
    },
  };
}
