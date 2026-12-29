import { buatAcak, rentang } from '../acak';
import { buatKanvas, gelapkan, kotak, type Ctx } from '../gambar';
import type { KonfigLatar, LampuTali } from '../latar/daftar';
import { MANIFEST } from '../manifest';
import { lampuMejaMenyala, type Konteks } from './konteks';
import { kedipLampu, pendar } from './pendar';

const { lebar, tinggi } = MANIFEST.stage;
const JARAK_BOHLAM = 20;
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

/** Siluet bohlam: tepi kiri dan lebar tiap baris, dari kaitnya. */
const BENTUK: Record<LampuTali['bentuk'], [number, number][]> = {
  lampion: [
    [-1, 4],
    [-2, 6],
    [-2, 6],
    [-2, 6],
    [-1, 4],
  ],
  lemon: [
    [0, 2],
    [-1, 4],
    [-1, 4],
    [-1, 4],
    [0, 2],
  ],
  kaca: [
    [0, 2],
    [-1, 4],
    [-1, 4],
    [0, 2],
    [0, 1],
  ],
};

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
  const { bentuk, warna } = konfig.tali;
  const bohlam: { x: number; fase: number; w: LampuTali['warna'][number] }[] = [];
  for (let x = 10; x < lebar; x += JARAK_BOHLAM)
    bohlam.push({ x, fase: rentang(acak, 0, 6.28), w: warna[bohlam.length % warna.length] });
  const kunang = Array.from({ length: 9 }, () => ({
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

  function siluet(ctx: Ctx, x: number, y: number, isi: string) {
    BENTUK[bentuk].forEach(([dx, w], j) => kotak(ctx, x + dx, y + j, w, 1, isi));
  }

  /** Bohlam siap tempel; titik (2, 1) adalah kaitnya pada kabel. */
  function lukisBohlam(gambar: (ctx: Ctx) => void): HTMLCanvasElement {
    const [kanvas, ctx] = buatKanvas(6, 8);
    ctx.translate(2, 0);
    gambar(ctx);
    return kanvas;
  }

  const spriteBohlam = new Map(
    warna.map((w) => [
      w,
      {
        padam: lukisBohlam((ctx) => {
          kotak(ctx, 0, 1, 2, 1, '#3A2228');
          siluet(ctx, 0, 2, w.kulit);
          if (bentuk === 'lampion') {
            kotak(ctx, -2, 4, 6, 1, gelapkan(w.kulit, 0.82));
            kotak(ctx, 0, 7, 2, 1, '#3A2228');
          } else kotak(ctx, 0, 3, 1, 1, '#FFF1CC');
        }),
        nyala: lukisBohlam((ctx) => {
          siluet(ctx, 0, 2, w.nyala);
          kotak(ctx, 0, 3, 2, 2, '#FFF8DC');
          if (bentuk === 'lampion') kotak(ctx, 0, 7, 2, 1, '#3A2228');
        }),
      },
    ]),
  );

  /** Furin: lonceng kaca dengan secarik kertas yang berayun pelan. */
  function loncengAngin(ctx: Ctx, [x, y]: [number, number], t: number) {
    const ayun = Math.sin(t * 0.9) + 0.4 * Math.sin(t * 1.7);
    const g = (j: number) => x + Math.round((ayun * j) / 16);
    kotak(ctx, x, y, 1, 4, '#3A2228');
    kotak(ctx, g(5) - 2, y + 4, 5, 1, '#DDF0F0');
    kotak(ctx, g(6) - 3, y + 5, 7, 4, '#A8D4DC');
    kotak(ctx, g(6) - 2, y + 5, 2, 2, '#F4FFFF');
    kotak(ctx, g(7) + 1, y + 6, 2, 2, '#D8667C');
    kotak(ctx, g(9) - 3, y + 9, 7, 1, '#6F9FB0');
    for (let j = 10; j < 15; j++) kotak(ctx, g(j), y + j, 1, 1, '#3A2228');
    for (let j = 15; j < 25; j++) kotak(ctx, g(j * 1.5) - 1, y + j, 3, 1, '#F7E3BD');
    kotak(ctx, g(28), y + 18, 1, 4, '#B8434A');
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
      let awal = 0;
      let yAwal = yTali(0, t);
      for (let x = 1; x <= lebar; x++) {
        const y = x < lebar ? yTali(x, t) : NaN;
        if (y === yAwal) continue;
        kotak(ctx, awal, yAwal, x - awal, 1, '#3A2228');
        awal = x;
        yAwal = y;
      }
      for (const b of bohlam) ctx.drawImage(spriteBohlam.get(b.w)!.padam, b.x - 2, yTali(b.x, t));
      if (konfig.furin) loncengAngin(ctx, konfig.furin, t);
    },

    /** `tTeras` adalah waktu tali terakhir digambar, agar nyala tepat menutupi bohlamnya. */
    gambar(ctx: Ctx, c: Konteks, tTeras: number) {
      const { k, t } = c;
      const nyala = lampuMejaMenyala(k);
      const malam = k.fase === 'malam';
      ctx.drawImage(tepi, 0, 0);
      if (k.fase !== 'malam' && k.kategori === 'cerah' && !k.kabut) {
        const [x, y] = konfig.matahari[k.fase];
        pendar(ctx, x, y, 34, '#FFE0A0', 0.6);
        pendar(ctx, x, y, 15, '#FFF0C8', 0.6);
      }
      if (nyala)
        for (const b of bohlam) {
          const y = yTali(b.x, tTeras);
          const kuat = 0.85 + 0.15 * Math.sin(t * 0.6 + b.fase);
          pendar(ctx, b.x + 1, y + 4, 16, b.w.pendar, (malam ? 0.6 : 0.4) * kuat);
          ctx.drawImage(spriteBohlam.get(b.w)!.nyala, b.x - 2, y);
        }
      LILIN.forEach(([x, y], i) => {
        if (nyala) pendar(ctx, x, y - 1, i ? 24 : 18, '#FFA24A', 0.46 * kedipLampu(t, i + 4));
        nyalaLilin(ctx, x, y, t, i);
      });
      if (nyala) pendar(ctx, 336, 219, 40, '#FFA24A', 0.3 * kedipLampu(t, 9), 0.35);
      if (konfig.bara) {
        const [x, y] = konfig.bara;
        const napas = 0.7 + 0.3 * Math.sin(t * 0.8);
        pendar(ctx, x, y, 22, '#FF7A3A', (nyala ? 0.5 : 0.22) * napas, 0.5);
      }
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
