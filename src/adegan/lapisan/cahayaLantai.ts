import type { KeadaanAdegan } from '@/tipe';
import { buatKanvas, kotak, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import { MANIFEST } from '../manifest';
import type { Konteks } from './konteks';
import { kedipLampu, pendar } from './pendar';

const Y0 = 203;
const PANJANG_BAYANG = 27;

const SINAR = {
  pagi: ['#FFE2B4', 0.3],
  siang: ['#FFF6DC', 0.2],
  sore: ['#FFA45E', 0.42],
} as const;

/** Bayangan kaki meja, rak, dan kasur: lantai baru terlihat mulai baris ini. */
function batasPerabot(x: number): number {
  if (x >= 154 && x < 326) return 215;
  if (x >= 335 && x < 379) return 206;
  if (x >= 413 && x < 461) return 215;
  return Y0;
}

/** Sinar matahari dari arah pemandangan beserta bayangan pagar dan meja di lantai teras. */
export function buatCahayaLantai(konfig: KonfigLatar) {
  const cache = new Map<string, HTMLCanvasElement>();
  const { lebar, tinggi } = MANIFEST.stage;

  function lukis(fase: keyof typeof SINAR): HTMLCanvasElement {
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    const [mx] = konfig.matahari[fase];
    const { awal, jarak, lebar: tebal } = konfig.pagar;
    const [warna] = SINAR[fase];
    for (let y = Y0; y < tinggi; y++) {
      const f = y - Y0;
      const sebar = 1 + f * 0.011;
      const pudar = f < 34 ? 1 : 1 - (f - 34) / 40;
      for (let x = 0; x < lebar; x++) {
        if (y < batasPerabot(x)) continue;
        const asal = mx + (x - mx) / sebar;
        if (asal > 154 && asal < 326) continue;
        if (f < PANJANG_BAYANG) {
          const sisa = (((asal - awal) % jarak) + jarak) % jarak;
          if (sisa < tebal) continue;
          if (f > PANJANG_BAYANG - 5) continue;
        }
        if (pudar < 1 && ((x + y) % 2 ? pudar < 0.66 : pudar < 0.33)) continue;
        kotak(ctx, x, y, 1, 1, warna);
      }
    }
    return kanvas;
  }

  return {
    gambar(ctx: Ctx, k: KeadaanAdegan) {
      if (k.fase === 'malam' || k.kategori !== 'cerah' || k.kabut) return;
      let gambar = cache.get(k.fase);
      if (!gambar) {
        gambar = lukis(k.fase);
        cache.set(k.fase, gambar);
      }
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = Math.min(1, SINAR[k.fase][1] * 2);
      ctx.drawImage(gambar, 0, 0);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = SINAR[k.fase][1] * 0.45;
      ctx.drawImage(gambar, 0, 0);
      ctx.restore();
    },

    /** Genangan cahaya lentera di lantai pada malam hari. */
    gambarLentera(ctx: Ctx, { k, t }: Konteks) {
      if (k.fase !== 'malam' && k.fase !== 'sore') return;
      const kuat = k.fase === 'malam' ? 0.34 : 0.16;
      konfig.lentera.forEach((l, i) =>
        pendar(ctx, l.x, 226, 62, l.warna, kuat * kedipLampu(t, i), 0.42),
      );
      pendar(ctx, 170, 167, 30, '#FFD58A', kuat * 0.9, 0.3);
    },
  };
}
