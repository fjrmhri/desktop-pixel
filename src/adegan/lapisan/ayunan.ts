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

/** Menyatukan irisan berurutan yang bergeser sama agar cukup satu kali gambar. */
function tiapRuas(
  jumlah: number,
  geser: (i: number) => [number, number],
  gambar: (awal: number, akhir: number, dx: number, dy: number) => void,
) {
  let awal = 0;
  let [dx, dy] = geser(0);
  for (let i = 1; i <= jumlah; i++) {
    const [x, y] = i < jumlah ? geser(i) : [NaN, NaN];
    if (x === dx && y === dy) continue;
    gambar(awal, i, dx, dy);
    awal = i;
    dx = x;
    dy = y;
  }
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
      const geser = (i: number): [number, number] => {
        const y = y0 + i;
        const f = i / (h - y0);
        const dx = Math.round(
          (Math.sin(waktu * 1.5 + y * 0.55) + Math.sin(waktu * 0.7 - y * 0.23)) *
            (0.5 + f * 1.7) *
            kuat,
        );
        return [dx, 0];
      };
      tiapRuas(h - y0, geser, (a, b, dx) => {
        if (dx) ctxAir.drawImage(latar, 0, y0 + a, lebar, b - a, dx, y0 + a, lebar, b - a);
      });
      ctxAir.globalCompositeOperation = 'destination-in';
      ctxAir.drawImage(air, 0, 0);
      ctx.drawImage(kanvasAir, 0, 0);
    },

    gambarDaun(ctx: Ctx, latar: HTMLCanvasElement, { k, t }: Konteks) {
      const gambar = potonganDaun(latar);
      const { h } = konfig.bukaan;
      const kuat = tiup(k.anginKmh);
      const geser = (i: number): [number, number] => {
        const x = i * LEBAR_KOLOM;
        const fase = t * 1.3 - x * 0.035;
        const dy = Math.round((Math.sin(fase) + 0.4 * Math.sin(t * 2.9 + x)) * 0.75 * kuat);
        const dx = Math.round(Math.sin(fase * 0.8 + 1) * 0.7 * kuat);
        return [dx, dy];
      };
      tiapRuas(lebar / LEBAR_KOLOM, geser, (a, b, dx, dy) => {
        if (!dx && !dy) return;
        const x = a * LEBAR_KOLOM;
        const w = (b - a) * LEBAR_KOLOM;
        ctx.drawImage(gambar, x, 0, w, h, x + dx, dy, w, h);
      });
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
        tiapRuas(
          TINGGI_GANTUNG,
          (y) => [Math.round((sudut * y) / 40), 0],
          (a, b, dx) => ctx.drawImage(gambar, l.x - 14, a, 28, b - a, l.x - 14 + dx, a, 28, b - a),
        );
      });
    },
  };
}
