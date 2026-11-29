import { MANIFEST } from './manifest';

export type Sasaran = 'kucing' | 'karakter' | 'buku';

interface Kotak {
  x: number;
  y: number;
  w: number;
  h: number;
}

function di(x: number, y: number, k: Kotak) {
  return x >= k.x && x < k.x + k.w && y >= k.y && y < k.y + k.h;
}

export function kotakKucing(xTengah: number, dasarY: number): Kotak {
  const { frameW, frameH } = MANIFEST.kucing;
  return { x: xTengah - frameW / 2, y: dasarY - frameH, w: frameW, h: frameH };
}

export function hitTest(x: number, y: number, kucing: { x: number; y: number }): Sasaran | null {
  if (di(x, y, kotakKucing(kucing.x, kucing.y))) return 'kucing';
  if (di(x, y, MANIFEST.bukuJurnal.hotspot)) return 'buku';
  if (di(x, y, MANIFEST.karakter.hotspot)) return 'karakter';
  return null;
}

export function hitungSkala(lebarViewport: number, tinggiViewport: number): number {
  return Math.max(lebarViewport / MANIFEST.stage.lebar, tinggiViewport / MANIFEST.stage.tinggi);
}
