import { buatAcak, rentang } from '../acak';
import { gelapkan, kotak, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import type { Konteks } from './konteks';

const WARNA = {
  kelopak: ['#FFE1E6', '#F6BCCB', '#E597AD'],
  daun: ['#F08E43', '#D65F35', '#FFC469'],
  camar: ['#FFFFFF', '#E6EEF5', '#FFFFFF'],
};

const SAYAP = [
  ['#...#', '.#.#.', '..#..'],
  ['.....', '##.##', '..#..'],
  ['.....', '.###.', '#...#'],
  ['.....', '##.##', '..#..'],
];

/** Kelopak sakura, daun mapel, atau camar yang bergerak di depan pemandangan. */
export function buatPartikel(konfig: KonfigLatar, seed: number) {
  const { bukaan, partikel: jenis, horison } = konfig;
  const acak = buatAcak(seed + 303);
  const burung = jenis === 'camar';
  const butir = Array.from({ length: burung ? 4 : jenis === 'daun' ? 14 : 22 }, (_, i) => ({
    x: rentang(acak, 0, bukaan.w),
    y: burung ? rentang(acak, 24, horison - 22) : rentang(acak, 10, bukaan.h),
    vx: burung ? rentang(acak, 5, 8) * (i % 2 ? 1 : -1) : rentang(acak, 3, 8),
    vy: rentang(acak, 5, 9),
    fase: rentang(acak, 0, 6.28),
    besar: acak() < 0.4,
    warna: WARNA[jenis][i % 3],
  }));

  return {
    perbarui({ k, dt, gerak }: Konteks) {
      if (!gerak) return;
      const angin = 1 + Math.min(k.anginKmh, 40) / 20;
      for (const b of butir) {
        b.fase += dt * (burung ? 0.7 : 1.5);
        if (burung) {
          b.x += b.vx * dt;
          b.y += Math.sin(b.fase) * 2 * dt;
          if (b.x < -12) b.x = bukaan.w + 8;
          if (b.x > bukaan.w + 12) b.x = -8;
          continue;
        }
        b.x += (b.vx * angin + Math.sin(b.fase) * 9) * dt;
        b.y += b.vy * dt;
        if (b.y > bukaan.h) {
          b.y = 8;
          b.x = rentang(acak, -40, bukaan.w);
        }
        if (b.x > bukaan.w) b.x -= bukaan.w;
      }
    },

    gambar(ctx: Ctx, { k, t }: Konteks) {
      const basah = k.kategori === 'hujan' || k.kategori === 'badai';
      if (burung && (basah || k.fase === 'malam')) return;
      const redup = k.fase === 'malam' ? 0.62 : k.fase === 'sore' ? 0.9 : 1;
      butir.forEach((b, i) => {
        const x = Math.round(b.x);
        const y = Math.round(b.y);
        const warna = redup < 1 ? gelapkan(b.warna, redup) : b.warna;
        if (burung) {
          SAYAP[Math.floor(t * 2.6 + i * 1.7) % 4].forEach((baris, j) => {
            for (let n = 0; n < 5; n++) if (baris[n] === '#') kotak(ctx, x + n, y + j, 1, 1, warna);
          });
          return;
        }
        const miring = Math.sin(b.fase) > 0;
        kotak(ctx, x, y, miring ? 2 : 1, miring ? 1 : 2, warna);
        if (b.besar) kotak(ctx, x + 1, y + 1, 1, 1, gelapkan(warna, 0.82));
      });
    },
  };
}
