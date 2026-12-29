import { buatKanvas, hexKeRgb, type Ctx } from '../gambar';

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TINGKAT = 6;
const cache = new Map<string, HTMLCanvasElement>();

function lukis(r: number, warna: string, pepat: number): HTMLCanvasElement {
  const u = r * 2 + 1;
  const [kanvas, ctx] = buatKanvas(u, Math.round(u * pepat));
  const { width: w, height: h } = kanvas;
  const data = ctx.createImageData(w, h);
  const rgb = hexKeRgb(warna);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - r) / r, (y - (h - 1) / 2) / (h / 2));
      if (d >= 1) continue;
      const p = (1 - d) ** 1.7 * TINGKAT;
      const naik = p % 1 > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0;
      data.data.set(
        [...rgb, (Math.min(TINGKAT, Math.floor(p) + naik) / TINGKAT) * 255],
        (y * w + x) * 4,
      );
    }
  ctx.putImageData(data, 0, 0);
  return kanvas;
}

/** Cahaya lembut bergaya piksel: gradasi bertingkat dengan dither, dicampur `screen`. */
export function pendar(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  warna: string,
  kuat: number,
  pepat = 1,
) {
  const kunci = `${r}:${warna}:${pepat}`;
  let gambar = cache.get(kunci);
  if (!gambar) {
    gambar = lukis(r, warna, pepat);
    cache.set(kunci, gambar);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(1, Math.max(0, kuat));
  ctx.drawImage(gambar, Math.round(x) - r, Math.round(y - gambar.height / 2));
  ctx.restore();
}

/** Kedip halus lampu minyak/lentera, sekitar 0,85–1. */
export function kedipLampu(t: number, benih: number): number {
  return 0.93 + 0.05 * Math.sin(t * 3.1 + benih * 2.7) + 0.03 * Math.sin(t * 7.7 + benih * 5.1);
}
