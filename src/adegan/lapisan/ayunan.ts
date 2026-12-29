import { buatKanvas, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import { MANIFEST } from '../manifest';
import type { Konteks } from './konteks';

const { lebar, tinggi } = MANIFEST.stage;
const LEBAR_KOLOM = 6;
const TINGGI_GANTUNG = 60;

const tiup = (anginKmh: number) => 0.7 + Math.min(anginKmh, 40) / 30;

/** Memecah topeng `{id}-topeng.png` menjadi kanvas alfa per saluran warna. */
export function pisahTopeng(gambar: HTMLImageElement): HTMLCanvasElement[] {
  const [, sumber] = buatKanvas(lebar, tinggi);
  sumber.drawImage(gambar, 0, 0);
  const asal = sumber.getImageData(0, 0, lebar, tinggi).data;
  const lolos = [
    (i: number) => asal[i] > 127,
    (i: number) => asal[i + 1] > 127,
    (i: number) => asal[i + 2] > 127,
    (i: number) => asal[i] > 31 && asal[i] < 128,
  ];
  return lolos.map((uji) => {
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    const data = ctx.createImageData(lebar, tinggi);
    for (let i = 0; i < asal.length; i += 4) if (uji(i)) data.data[i + 3] = 255;
    ctx.putImageData(data, 0, 0);
    return kanvas;
  });
}

/** Menggambar ulang air (bergelombang) dan dedaunan (tertiup angin) dari gambar diam. */
export function buatAyunan(konfig: KonfigLatar, air: HTMLCanvasElement, daun: HTMLCanvasElement) {
  const [kanvasAir, ctxAir] = buatKanvas(lebar, tinggi);
  const potongan = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

  function potonganDaun(latar: HTMLCanvasElement): HTMLCanvasElement {
    const ada = potongan.get(latar);
    if (ada) return ada;
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    ctx.drawImage(latar, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(daun, 0, 0);
    potongan.set(latar, kanvas);
    return kanvas;
  }

  return {
    gambarAir(ctx: Ctx, latar: HTMLCanvasElement, { k, t }: Konteks) {
      const y0 = konfig.air;
      if (!y0) return;
      const { h } = konfig.bukaan;
      const waktu = Math.floor(t * 10) / 10;
      const kuat = tiup(k.anginKmh);
      ctxAir.globalCompositeOperation = 'copy';
      ctxAir.drawImage(latar, 0, 0);
      ctxAir.globalCompositeOperation = 'source-over';
      for (let y = y0; y < h; y++) {
        const f = (y - y0) / (h - y0);
        const geser = Math.round(
          (Math.sin(waktu * 1.5 + y * 0.55) + Math.sin(waktu * 0.7 - y * 0.23)) *
            (0.5 + f * 1.7) *
            kuat,
        );
        if (geser) ctxAir.drawImage(latar, 0, y, lebar, 1, geser, y, lebar, 1);
      }
      ctxAir.globalCompositeOperation = 'destination-in';
      ctxAir.drawImage(air, 0, 0);
      ctx.drawImage(kanvasAir, 0, 0);
    },

    gambarDaun(ctx: Ctx, latar: HTMLCanvasElement, { k, t }: Konteks) {
      const gambar = potonganDaun(latar);
      const { h } = konfig.bukaan;
      const kuat = tiup(k.anginKmh);
      for (let x = 0; x < lebar; x += LEBAR_KOLOM) {
        const fase = t * 1.3 - x * 0.035;
        const dy = Math.round((Math.sin(fase) + 0.4 * Math.sin(t * 2.9 + x)) * 0.75 * kuat);
        const dx = Math.round(Math.sin(fase * 0.8 + 1) * 0.7 * kuat);
        if (dx || dy) ctx.drawImage(gambar, x, 0, LEBAR_KOLOM, h, x + dx, dy, LEBAR_KOLOM, h);
      }
    },

    /** Lampion/lentera berayun dari kaitnya; dedaunan pergola naik turun per kolom. */
    gambarGantung(ctx: Ctx, gambar: HTMLImageElement, { k, t }: Konteks) {
      const kuat = tiup(k.anginKmh);
      const lampu = konfig.lentera.filter((l) => !l.diam);
      if (!lampu.length) {
        ctx.drawImage(gambar, 0, 0);
        for (let x = 0; x < lebar; x += LEBAR_KOLOM) {
          const dy = Math.round(Math.sin(t * 1.2 - x * 0.04) * 0.8 * kuat);
          if (dy > 0)
            ctx.drawImage(
              gambar,
              x,
              0,
              LEBAR_KOLOM,
              TINGGI_GANTUNG,
              x,
              dy,
              LEBAR_KOLOM,
              TINGGI_GANTUNG,
            );
        }
        return;
      }
      lampu.forEach((l, i) => {
        const sudut = Math.sin(t * 1.1 + i * 1.8) * 2.4 * kuat;
        for (let y = 0; y < TINGGI_GANTUNG; y++) {
          const dx = Math.round((sudut * y) / 40);
          ctx.drawImage(gambar, l.x - 14, y, 28, 1, l.x - 14 + dx, y, 28, 1);
        }
      });
    },
  };
}
