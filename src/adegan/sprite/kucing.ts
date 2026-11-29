import { PALET } from '../palet';
import type { SpriteGrid } from './format';
import { batasIsi, cerminkanPita, geser, tempatkan, warnai, type Baris } from './olahGrid';
import data from './pose-gambar.json';

export const LEBAR_KUCING = 36;
export const TINGGI_KUCING = 26;

const PALET_POSE: Record<string, string> = data.palet;
const kode = (hex: string) =>
  Object.keys(PALET_POSE).find((k) => PALET_POSE[k].toUpperCase() === hex.toUpperCase()) ?? '.';

const RAPIKAN: Record<string, string> = {
  ...Object.fromEntries(
    [PALET.dinding, PALET.dindingUngu, PALET.bata, PALET.bataTerang, PALET.marun].map((h) => [
      kode(h),
      kode(PALET.coklatTua),
    ]),
  ),
  [kode(PALET.merah)]: kode(PALET.bataMerah),
  [kode(PALET.lampu)]: kode(PALET.cahaya),
};
const HITAM = kode(PALET.hitam);
const BULU = kode(PALET.oyen);

function pasang(baris: string[]): Baris {
  const w = baris[0].length;
  const h = baris.length;
  const dx = Math.round((LEBAR_KUCING - w) / 2);
  return warnai(tempatkan(baris, LEBAR_KUCING, TINGGI_KUCING, dx, TINGGI_KUCING - h), RAPIKAN);
}

function ekor(b: Baris): Baris {
  const k = batasIsi(b);
  return geser(b, { x0: k.x0, y0: k.y0, x1: k.x0 + 6, y1: k.y0 + 7 }, 1, 0);
}

function kedip(b: Baris): Baris {
  const k = batasIsi(b);
  const tengahX = (k.x0 + k.x1) / 2;
  const batasY = k.y0 + (k.y1 - k.y0) * 0.6;
  const isi = (x: number, y: number) => b[y]?.[x] !== undefined && b[y][x] !== '.';
  const sel = b.map((r) => r.split(''));
  for (let y = k.y0; y < batasY; y++) {
    for (let x = Math.ceil(tengahX); x < k.x1; x++) {
      if (b[y][x] !== HITAM) continue;
      if (!isi(x - 1, y) || !isi(x + 1, y) || !isi(x, y - 1) || !isi(x, y + 1)) continue;
      if (b[y + 1][x] === HITAM) sel[y][x] = BULU;
    }
  }
  return sel.map((r) => r.join(''));
}

function naik(b: Baris, n: number): Baris {
  return tempatkan(b, LEBAR_KUCING, TINGGI_KUCING, 0, -n);
}

function lonjak(b: Baris): Baris {
  const k = batasIsi(b);
  return geser(b, { x0: k.x0, y0: k.y0, x1: k.x1, y1: k.y1 - 3 }, 0, -1);
}

function napas(b: Baris): Baris {
  const k = batasIsi(b);
  const x1 = k.x0 + Math.round((k.x1 - k.x0) * 0.55);
  return geser(b, { x0: k.x0 + 1, y0: k.y0, x1, y1: k.y0 + 6 }, 0, -1);
}

const diam = pasang(data.kucing.diam.baris);
const jalan = pasang(data.kucing.jalan.baris);
const lompat = pasang(data.kucing.lompat.baris);
const duduk = pasang(data.kucing.duduk.baris);
const tidur = pasang(data.kucing.tidur.baris);
const jalanSilang = cerminkanPita(jalan, TINGGI_KUCING - 3, TINGGI_KUCING);

export const SPRITE_KUCING: SpriteGrid = {
  lebar: LEBAR_KUCING,
  tinggi: TINGGI_KUCING,
  palet: PALET_POSE,
  animasi: {
    diam: { fps: 3, frame: [diam, diam, ekor(diam), ekor(diam), diam, kedip(diam)] },
    jalan: { fps: 6, frame: [jalan, lonjak(jalan), jalanSilang, lonjak(jalanSilang)] },
    duduk: { fps: 3, frame: [duduk, duduk, duduk, duduk, duduk, kedip(duduk)] },
    tidur: { fps: 2, frame: [tidur, napas(tidur)] },
    lompat: { fps: 6, frame: [lompat, ekor(lompat)] },
    reaksi: { fps: 6, frame: [naik(diam, 2), naik(kedip(diam), 3)] },
  },
};
