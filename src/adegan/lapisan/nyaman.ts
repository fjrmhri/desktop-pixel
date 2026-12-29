import { buatAcak, rentang } from '../acak';
import { buatKanvas, kotak, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import { MANIFEST } from '../manifest';
import { lampuMejaMenyala, type Konteks } from './konteks';
import { kedipLampu, pendar } from './pendar';

const { lebar, tinggi } = MANIFEST.stage;
const JARAK_BOHLAM = 15;
const LENGKUNG = 120;
const TURUN = 13;
const Y_TALI = 9;

/** Titik sumbu lilin: meja, lalu tiga lilin lantai. */
const LILIN: [number, number][] = [
  [184, 159],
  [330, 205],
  [336, 210],
  [342, 207],
];
const CANGKIR_POUF: [number, number] = [396, 224];

/** Uap tipis yang naik perlahan dari (x, y). */
export function gambarUap(ctx: Ctx, x: number, y: number, t: number) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const f = (t * 0.28 + i / 4 + x * 0.013) % 1;
    ctx.globalAlpha = Math.sin(f * Math.PI) * 0.5;
    const dx = Math.sin(f * 5 + i * 2 + x) * (0.5 + f * 2);
    kotak(ctx, x + dx, y - f * 12, f > 0.55 ? 2 : 1, 2, '#FFF3DC');
  }
  ctx.restore();
}

/** Lampu tali, lilin, uap, kunang-kunang, dan tepi hangat di teras. */
export function buatNyaman(konfig: KonfigLatar, seed: number) {
  const acak = buatAcak(seed + 41);
  const bohlam: { x: number; fase: number }[] = [];
  for (let x = 8; x < lebar; x += JARAK_BOHLAM) bohlam.push({ x, fase: rentang(acak, 0, 6.28) });
  const kunang = Array.from({ length: 12 }, () => ({
    x: rentang(acak, 10, 470),
    y: rentang(acak, 128, 214),
    fase: rentang(acak, 0, 6.28),
    v: rentang(acak, 0.25, 0.6),
  }));

  const [tepi, ctxTepi] = buatKanvas(lebar, tinggi);
  const gradasi = ctxTepi.createRadialGradient(240, 150, 150, 240, 150, 300);
  gradasi.addColorStop(0, 'rgba(46,20,24,0)');
  gradasi.addColorStop(1, 'rgba(46,20,24,0.55)');
  ctxTepi.fillStyle = gradasi;
  ctxTepi.fillRect(0, 0, lebar, tinggi);

  function yTali(x: number, t: number): number {
    const f = (((x + 60) % LENGKUNG) + LENGKUNG) % LENGKUNG;
    const ayun = Math.sin(t * 0.7 + Math.floor((x + 60) / LENGKUNG) * 1.4) * 0.8;
    return Math.round(Y_TALI + (TURUN + ayun) * Math.sin((Math.PI * f) / LENGKUNG));
  }

  function nyalaLilin(ctx: Ctx, x: number, y: number, t: number, i: number) {
    const goyang = Math.round(Math.sin(t * 2.3 + i * 2) * 0.7);
    const tinggiApi = Math.sin(t * 5.1 + i) > 0.2 ? 4 : 3;
    kotak(ctx, x - 1, y - 2, 3, 2, '#FF9A3C');
    kotak(ctx, x, y - 2, 1, 2, '#FFF2B8');
    kotak(ctx, x + goyang, y - tinggiApi, 1, tinggiApi - 2, '#FFD06A');
  }

  return {
    /** Kabel dan bohlam padam; digambar bersama teras agar ikut tint. */
    gambarTali(ctx: Ctx, { t }: Konteks) {
      for (let x = 0; x < lebar; x++) kotak(ctx, x, yTali(x, t), 1, 1, '#3A2228');
      for (const b of bohlam) {
        const y = yTali(b.x, t);
        kotak(ctx, b.x, y + 1, 2, 1, '#3A2228');
        kotak(ctx, b.x - 1, y + 2, 4, 4, '#E8B878');
        kotak(ctx, b.x, y + 6, 2, 1, '#C98A50');
        kotak(ctx, b.x, y + 3, 1, 1, '#FFF1CC');
      }
    },

    gambar(ctx: Ctx, c: Konteks) {
      const { k, t } = c;
      const nyala = lampuMejaMenyala(k);
      const malam = k.fase === 'malam';
      ctx.drawImage(tepi, 0, 0);
      if (nyala)
        for (const b of bohlam) {
          const y = yTali(b.x, t);
          const kuat = 0.8 + 0.2 * Math.sin(t * 0.9 + b.fase);
          pendar(ctx, b.x + 1, y + 4, 15, '#FFB45A', (malam ? 0.62 : 0.4) * kuat);
          kotak(ctx, b.x - 1, y + 2, 4, 4, '#FFD98A');
          kotak(ctx, b.x, y + 2, 2, 3, '#FFF8DC');
        }
      LILIN.forEach(([x, y], i) => {
        if (nyala) pendar(ctx, x, y - 1, i ? 24 : 18, '#FFA24A', 0.46 * kedipLampu(t, i + 4));
        nyalaLilin(ctx, x, y, t, i);
      });
      if (nyala) pendar(ctx, 336, 219, 40, '#FFA24A', 0.3 * kedipLampu(t, 9), 0.35);
      gambarUap(ctx, ...CANGKIR_POUF, t);
      for (const [x, y] of konfig.uap) gambarUap(ctx, x, y, t);
      if (!malam || k.kategori === 'hujan' || k.kategori === 'badai') return;
      for (const p of kunang) {
        const terang = Math.sin(t * p.v * 2.4 + p.fase);
        if (terang < 0.1) continue;
        const x = p.x + Math.sin(t * p.v + p.fase) * 16;
        const y = p.y + Math.sin(t * p.v * 1.7 + p.fase * 2) * 7;
        pendar(ctx, x, y, 5, '#E8F07A', terang * 0.7);
        kotak(ctx, x, y, 1, 1, '#FBFFC0');
      }
    },
  };
}
