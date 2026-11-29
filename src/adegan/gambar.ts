export type Ctx = CanvasRenderingContext2D;

export function hexKeRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

function dua(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');
}

export function rgbKeHex(r: number, g: number, b: number): string {
  return `#${dua(r)}${dua(g)}${dua(b)}`.toUpperCase();
}

export function campur(a: string, b: string, t: number): string {
  const x = hexKeRgb(a);
  const y = hexKeRgb(b);
  return rgbKeHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}

export function gelapkan(hex: string, faktor: number): string {
  const [r, g, b] = hexKeRgb(hex);
  return rgbKeHex(r * faktor, g * faktor, b * faktor);
}

export function kotak(ctx: Ctx, x: number, y: number, w: number, h: number, warna: string) {
  ctx.fillStyle = warna;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function titik(ctx: Ctx, x: number, y: number, warna: string) {
  ctx.fillStyle = warna;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

export function cakram(ctx: Ctx, cx: number, cy: number, r: number, warna: string) {
  ctx.fillStyle = warna;
  for (let dy = -r; dy <= r; dy++) {
    const setengah = Math.floor(Math.sqrt(r * r - dy * dy + 0.25));
    ctx.fillRect(Math.round(cx) - setengah, Math.round(cy) + dy, setengah * 2 + 1, 1);
  }
}

export function elips(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, warna: string) {
  ctx.fillStyle = warna;
  for (let dy = -ry; dy <= ry; dy++) {
    const setengah = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    ctx.fillRect(Math.round(cx) - setengah, Math.round(cy) + dy, setengah * 2 + 1, 1);
  }
}

export function cincin(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number[],
  alpha: number[],
  warna: string,
  faktor = 1,
) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = radius.length - 1; i >= 0; i--) {
    ctx.globalAlpha = alpha[i] * faktor;
    cakram(ctx, cx, cy, radius[i], warna);
  }
  ctx.restore();
}

export function garisPiksel(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  warna: string,
) {
  ctx.fillStyle = warna;
  let x = Math.round(x0);
  let y = Math.round(y0);
  const xa = Math.round(x1);
  const ya = Math.round(y1);
  const dx = Math.abs(xa - x);
  const dy = -Math.abs(ya - y);
  const sx = x < xa ? 1 : -1;
  const sy = y < ya ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 1000; n++) {
    ctx.fillRect(x, y, 1, 1);
    if (x === xa && y === ya) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

export function buatKanvas(lebar: number, tinggi: number): [HTMLCanvasElement, Ctx] {
  const k = document.createElement('canvas');
  k.width = lebar;
  k.height = tinggi;
  const ctx = k.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [k, ctx];
}
