import type { KeadaanAdegan } from '@/tipe';
import { buatKanvas, kotak, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import { MANIFEST } from '../manifest';
import type { Konteks } from './konteks';
import { BAYER, kedipLampu, pendar } from './pendar';

const Y0 = 203;
const PANJANG_BAYANG = 26;
const PUDAR = 14;

const SINAR = {
  pagi: ['#FFE2B4', 0.3],
  siang: ['#FFF6DC', 0.2],
  sore: ['#FFA45E', 0.42],
} as const;

/** Sinar matahari dari arah pemandangan di tepi balkon beserta bayangan pagar; atap menahan sisanya. */
export function buatCahayaLantai(konfig: KonfigLatar, lantai: HTMLCanvasElement) {
  const cache = new Map<string, HTMLCanvasElement>();
  const { lebar, tinggi } = MANIFEST.stage;

  function lukis(fase: keyof typeof SINAR): HTMLCanvasElement {
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    const [mx] = konfig.matahari[fase];
    const { awal, jarak, lebar: tebal } = konfig.pagar;
    const [warna] = SINAR[fase];
    for (let y = Y0; y < Y0 + PANJANG_BAYANG; y++) {
      const f = y - Y0;
      const sebar = 1 + f * 0.011;
      const pudar = Math.min(1, (PANJANG_BAYANG - f) / PUDAR);
      for (let x = 0; x < lebar; x++) {
        const asal = mx + (x - mx) / sebar;
        if (asal > 154 && asal < 326) continue;
        const sisa = (((asal - awal) % jarak) + jarak) % jarak;
        if (sisa < tebal) continue;
        if (pudar < (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) continue;
        kotak(ctx, x, y, 1, 1, warna);
      }
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(lantai, 0, 0);
    return kanvas;
  }

  /** Lantai yang terkena sinar; null bila matahari tertutup atau malam. */
  function ambil(k: KeadaanAdegan): HTMLCanvasElement | null {
    if (k.fase === 'malam' || k.kategori !== 'cerah' || k.kabut) return null;
    let gambar = cache.get(k.fase);
    if (!gambar) {
      gambar = lukis(k.fase);
      cache.set(k.fase, gambar);
    }
    return gambar;
  }

  return {
    ambil,
    gambar(ctx: Ctx, k: KeadaanAdegan) {
      const gambar = ambil(k);
      if (!gambar || k.fase === 'malam') return;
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
