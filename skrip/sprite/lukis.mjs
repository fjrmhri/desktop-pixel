import { derau, jepit } from '../latar/pustaka.mjs';

/** Kanvas sprite kecil berisi warna hex per piksel. Cahaya datang dari kiri atas. */
export class Lembar {
  constructor(lebar, tinggi) {
    this.lebar = lebar;
    this.tinggi = tinggi;
    this.sel = Array(lebar * tinggi).fill(null);
  }

  titik(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < this.lebar && y < this.tinggi)
      this.sel[y * this.lebar + x] = c;
  }

  ambil(x, y) {
    if (x < 0 || y < 0 || x >= this.lebar || y >= this.tinggi) return null;
    return this.sel[y * this.lebar + x];
  }

  kotak(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.titik(x + i, y + j, c);
  }

  isi(fn) {
    for (let y = 0; y < this.tinggi; y++)
      for (let x = 0; x < this.lebar; x++) this.titik(x, y, fn(x + 0.5, y + 0.5, x, y));
  }

  bola(cx, cy, rx, ry, ramp, { terang = 0, acak = 0 } = {}) {
    this.isi((x, y, ix, iy) => {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return nada(ramp, 0.55 + terang - nx * 0.28 - ny * 0.5 + (derau(ix, iy, 4) - 0.5) * acak);
    });
  }

  /** Garis tebal meruncing dari (x0,y0) ke (x1,y1). */
  kapsul(x0, y0, x1, y1, r0, r1, ramp, { terang = 0 } = {}) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const p2 = dx * dx + dy * dy || 1;
    this.isi((x, y) => {
      const h = jepit(((x - x0) * dx + (y - y0) * dy) / p2, 0, 1);
      const r = r0 + (r1 - r0) * h;
      const nx = (x - x0 - dx * h) / r;
      const ny = (y - y0 - dy * h) / r;
      if (nx * nx + ny * ny > 1) return null;
      return nada(ramp, 0.55 + terang - nx * 0.38 - ny * 0.36);
    });
  }

  tumpuk(atas, dx = 0, dy = 0) {
    for (let y = 0; y < atas.tinggi; y++)
      for (let x = 0; x < atas.lebar; x++) this.titik(x + dx, y + dy, atas.ambil(x, y));
    return this;
  }

  tepi(c) {
    const baru = [];
    for (let y = 0; y < this.tinggi; y++)
      for (let x = 0; x < this.lebar; x++)
        if (
          !this.ambil(x, y) &&
          (this.ambil(x - 1, y) ||
            this.ambil(x + 1, y) ||
            this.ambil(x, y - 1) ||
            this.ambil(x, y + 1))
        )
          baru.push([x, y]);
    for (const [x, y] of baru) this.titik(x, y, c);
    return this;
  }
}

export function nada(ramp, t) {
  return ramp[jepit(Math.floor(t * ramp.length), 0, ramp.length - 1)];
}

const HURUF = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Mengubah kumpulan animasi menjadi palet huruf dan baris teks. */
export function keGrid(animasi) {
  const kode = new Map();
  const hasil = {};
  for (const [nama, { fps, frame }] of Object.entries(animasi)) {
    hasil[nama] = {
      fps,
      frame: frame.map(({ lembar }) =>
        Array.from({ length: lembar.tinggi }, (_, y) =>
          Array.from({ length: lembar.lebar }, (_, x) => {
            const c = lembar.ambil(x, y);
            if (!c) return '.';
            if (!kode.has(c)) kode.set(c, HURUF[kode.size]);
            return kode.get(c);
          }).join(''),
        ),
      ),
    };
    if (frame.some((f) => f.anchor)) hasil[nama].anchor = frame.map((f) => f.anchor ?? {});
  }
  if (kode.size > HURUF.length) throw new Error(`Palet terlalu besar: ${kode.size}`);
  return { palet: Object.fromEntries([...kode].map(([c, h]) => [h, c])), animasi: hasil };
}
