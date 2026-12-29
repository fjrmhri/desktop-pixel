import type { FaseWaktu, KeadaanAdegan } from '@/tipe';
import { buatKanvas, campur, hexKeRgb, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { BAYER } from './pendar';

const { lebar, tinggi } = MANIFEST.stage;
const TINGKAT = 14;

interface Suasana {
  /** Pengali warna pemandangan di luar. */
  luar: string;
  /** Pengali warna di bagian teras yang paling teduh. */
  teduh: string;
  /** Cahaya luar yang menyapu tepi atas benda. */
  tepi: [string, number];
}

const SUASANA: Record<FaseWaktu, Suasana> = {
  pagi: { luar: '#CFC2CC', teduh: '#4E4260', tepi: ['#FFD9B0', 0.34] },
  siang: { luar: '#C6C2D0', teduh: '#463E5C', tepi: ['#DCEBFF', 0.36] },
  sore: { luar: '#CDB6BC', teduh: '#4C3850', tepi: ['#FFB078', 0.4] },
  malam: { luar: '#DAD6E6', teduh: '#6E5E7C', tepi: ['#8FA6E0', 0.2] },
};

const jepit = (n: number) => Math.min(1, Math.max(0, n));

/** Kepekatan bayangan atap balkon: paling teduh di dekat pengamat, sudut, dan bawah atap. */
function kepekatan(x: number, y: number): number {
  const sisi = Math.abs(x - lebar / 2) / (lebar / 2);
  const dekat = jepit((y - 206) / 64);
  const atap = jepit(1 - y / 26);
  return 0.6 + dekat * 0.3 + sisi ** 2.4 * 0.24 + atap * 0.3;
}

/** Teras beratap: teduh di dalam, sehingga cahaya datang dari pemandangan. */
export function buatNaungan(ambilSinar: (k: KeadaanAdegan) => HTMLCanvasElement | null) {
  const cache = new Map<string, HTMLCanvasElement>();
  const [garis, ctxGaris] = buatKanvas(lebar, tinggi);

  function lukis(fase: FaseWaktu, sinar: HTMLCanvasElement | null): HTMLCanvasElement {
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    if (sinar) ctx.drawImage(sinar, 0, 0);
    const data = ctx.getImageData(0, 0, lebar, tinggi);
    const warna = Array.from({ length: TINGKAT + 1 }, (_, i) =>
      hexKeRgb(campur('#FFFFFF', SUASANA[fase].teduh, i / TINGKAT)),
    );
    for (let y = 0; y < tinggi; y++)
      for (let x = 0; x < lebar; x++) {
        const i = (y * lebar + x) * 4;
        const terkenaSinar = data.data[i + 3] > 0;
        const p = jepit(kepekatan(x, y) * (terkenaSinar ? 0.4 : 1)) * TINGKAT;
        const naik = p % 1 > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0;
        data.data.set([...warna[Math.min(TINGKAT, Math.floor(p) + naik)], 255], i);
      }
    ctx.putImageData(data, 0, 0);
    return kanvas;
  }

  return {
    gambarLuar(ctx: Ctx, k: KeadaanAdegan) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      kotak(ctx, 0, 0, lebar, tinggi, SUASANA[k.fase].luar);
      ctx.restore();
    },

    /** Pemanggil memotong hasilnya kembali ke siluet teras. */
    gambarTeduh(ctx: Ctx, k: KeadaanAdegan) {
      const sinar = ambilSinar(k);
      const kunci = `${k.fase}:${sinar ? 1 : 0}`;
      let gambar = cache.get(kunci);
      if (!gambar) {
        gambar = lukis(k.fase, sinar);
        cache.set(kunci, gambar);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(gambar, 0, 0);
      ctx.restore();
    },

    /** Garis cahaya satu piksel di tepi atas siluet yang membelakangi pemandangan. */
    gambarTepi(ctx: Ctx, siluet: HTMLCanvasElement, k: KeadaanAdegan) {
      const [warna, kuat] = SUASANA[k.fase].tepi;
      ctxGaris.globalCompositeOperation = 'copy';
      ctxGaris.drawImage(siluet, 0, 0);
      ctxGaris.globalCompositeOperation = 'destination-out';
      ctxGaris.drawImage(siluet, 0, 1);
      ctxGaris.globalCompositeOperation = 'source-in';
      kotak(ctxGaris, 0, 0, lebar, tinggi, warna);
      ctxGaris.clearRect(0, 0, lebar, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = k.kategori === 'cerah' ? kuat : kuat * 0.6;
      ctx.drawImage(garis, 0, 0);
      ctx.restore();
    },
  };
}
