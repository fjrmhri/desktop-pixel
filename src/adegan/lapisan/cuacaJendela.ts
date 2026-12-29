import type { KeadaanAdegan } from '@/tipe';
import { buatAcak, rentang } from '../acak';
import { kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import type { Kotak } from '../latar/daftar';
import type { Konteks } from './konteks';

const JUMLAH_HUJAN: Record<KeadaanAdegan['intensitas'], number> = {
  ringan: 40,
  sedang: 90,
  lebat: 160,
};
const JUMLAH_TETES: Record<KeadaanAdegan['intensitas'], number> = {
  ringan: 12,
  sedang: 24,
  lebat: 40,
};

const adaHujan = (k: KeadaanAdegan) => k.kategori === 'hujan' || k.kategori === 'badai';

const LUAS_JENDELA = MANIFEST.jendela.kaca.w * MANIFEST.jendela.kaca.h;

interface Tetes {
  x: number;
  y: number;
  r: number;
  meluncur: boolean;
  tunggu: number;
  sisaJarak: number;
  jejak: number;
}

export function buatCuacaJendela(seed: number, saatPetir?: () => void, area: Kotak | null = null) {
  const kaca = area ?? MANIFEST.jendela.kaca;
  const rapat = Math.max(1, Math.round((kaca.w * kaca.h) / LUAS_JENDELA));
  const acak = buatAcak(seed);

  const hujan = Array.from({ length: 160 * rapat }, () => ({
    x: rentang(acak, kaca.x - 24, kaca.x + kaca.w + 8),
    y: rentang(acak, kaca.y - 10, kaca.y + kaca.h),
    v: rentang(acak, 140, 200),
  }));

  const tetes: Tetes[] = Array.from({ length: 40 }, () => ({
    x: Math.round(rentang(acak, kaca.x + 2, kaca.x + kaca.w - 3)),
    y: Math.round(rentang(acak, kaca.y + 2, kaca.y + kaca.h - 8)),
    r: acak() < 0.6 ? 1 : 2,
    meluncur: false,
    tunggu: rentang(acak, 1, 8),
    sisaJarak: 0,
    jejak: 0,
  }));

  const petir = {
    sisa: rentang(acak, 6, 18),
    bolt: null as null | { titik: [number, number][]; sisa: number },
    ganda: false,
    jedaGanda: 0,
    kilat: 0,
  };

  function buatBolt() {
    const titik: [number, number][] = [];
    let x = rentang(acak, kaca.x + 20, kaca.x + kaca.w - 20);
    let y = kaca.y;
    titik.push([x, y]);
    const panjang = rentang(acak, 40, 70);
    while (y < kaca.y + panjang) {
      y += rentang(acak, 5, 10);
      x += rentang(acak, -7, 7);
      titik.push([x, y]);
    }
    return titik;
  }

  function sudut(k: KeadaanAdegan) {
    return (Math.min(k.anginKmh, 40) / 40) * 25;
  }

  return {
    perbarui({ k, dt, gerak }: Konteks) {
      if (!gerak) return;
      if (adaHujan(k)) {
        const miring = Math.tan((sudut(k) * Math.PI) / 180);
        const n = JUMLAH_HUJAN[k.intensitas] * rapat;
        for (let i = 0; i < n; i++) {
          const h = hujan[i];
          h.y += h.v * dt;
          h.x += h.v * dt * miring;
          if (h.y > kaca.y + kaca.h) {
            h.y = kaca.y - rentang(acak, 0, 12);
            h.x = rentang(acak, kaca.x - 24, kaca.x + kaca.w + 8);
          }
        }
        const nt = JUMLAH_TETES[k.intensitas];
        for (let i = 0; i < nt; i++) {
          const d = tetes[i];
          if (d.meluncur) {
            const gerakY = rentang(acak, 4, 10) * dt;
            d.y += gerakY;
            d.sisaJarak -= gerakY;
            d.jejak = Math.min(4, d.jejak + gerakY);
            if (d.sisaJarak <= 0) {
              d.meluncur = false;
              d.tunggu = rentang(acak, 2, 10);
            }
            if (d.y > kaca.y + kaca.h - 2) {
              d.y = Math.round(rentang(acak, kaca.y + 2, kaca.y + 30));
              d.x = Math.round(rentang(acak, kaca.x + 2, kaca.x + kaca.w - 3));
              d.meluncur = false;
              d.jejak = 0;
            }
          } else {
            d.tunggu -= dt;
            if (d.tunggu <= 0) {
              d.meluncur = true;
              d.sisaJarak = rentang(acak, 6, 20);
              d.jejak = 0;
            }
          }
        }
      }
      if (k.kategori === 'badai') {
        petir.sisa -= dt;
        if (petir.kilat > 0) petir.kilat = Math.max(0, petir.kilat - dt / 0.3);
        if (petir.bolt) {
          petir.bolt.sisa -= dt;
          if (petir.bolt.sisa <= 0) petir.bolt = null;
        }
        if (petir.ganda) {
          petir.jedaGanda -= dt;
          if (petir.jedaGanda <= 0) {
            petir.ganda = false;
            petir.bolt = { titik: buatBolt(), sisa: 0.12 };
            petir.kilat = 1;
            saatPetir?.();
          }
        }
        if (petir.sisa <= 0) {
          petir.sisa = rentang(acak, 6, 18);
          petir.bolt = { titik: buatBolt(), sisa: 0.12 };
          petir.kilat = 1;
          saatPetir?.();
          if (acak() < 0.3) {
            petir.ganda = true;
            petir.jedaGanda = 0.15 + 0.12;
          }
        }
      } else {
        petir.bolt = null;
        petir.kilat = 0;
        petir.ganda = false;
      }
    },

    gambarHujan(ctx: Ctx, k: KeadaanAdegan) {
      if (!adaHujan(k)) return;
      ctx.save();
      ctx.globalAlpha = 0.7;
      const warna = k.fase === 'malam' ? '#7E9EA9' : '#80A6AD';
      const n = JUMLAH_HUJAN[k.intensitas] * rapat;
      for (let i = 0; i < n; i++) {
        const h = hujan[i];
        if (h.y < kaca.y || h.y > kaca.y + kaca.h - 3 || h.x < kaca.x || h.x > kaca.x + kaca.w)
          continue;
        kotak(ctx, h.x, h.y, 1, 3, warna);
      }
      ctx.restore();
    },

    gambarPetir(ctx: Ctx, k: KeadaanAdegan) {
      if (k.kategori !== 'badai' || !petir.bolt) return;
      const t = petir.bolt.titik;
      for (let i = 1; i < t.length; i++) {
        const [x0, y0] = t[i - 1];
        const [x1, y1] = t[i];
        const langkah = Math.max(1, Math.round(y1 - y0));
        for (let s = 0; s <= langkah; s++) {
          const f = s / langkah;
          kotak(ctx, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 1, 1, '#F0CB87');
        }
      }
    },

    kilatGlobal(): number {
      return petir.kilat;
    },

    gambarKabut(ctx: Ctx, k: KeadaanAdegan) {
      if (!k.kabut) return;
      ctx.save();
      ctx.globalAlpha = k.fase === 'malam' ? 0.3 : 0.35;
      kotak(ctx, kaca.x, kaca.y, kaca.w, kaca.h, k.fase === 'malam' ? '#546A7A' : '#C9CFC8');
      ctx.restore();
    },

    gambarKaca(ctx: Ctx, k: KeadaanAdegan) {
      if (adaHujan(k)) {
        const n = JUMLAH_TETES[k.intensitas];
        for (let i = 0; i < n; i++) {
          const d = tetes[i];
          ctx.save();
          if (d.jejak >= 1) {
            ctx.globalAlpha = 0.5;
            kotak(ctx, d.x, d.y - Math.round(d.jejak), 1, Math.round(d.jejak), '#7E9EA9');
          }
          ctx.globalAlpha = 0.8;
          kotak(ctx, d.x, d.y, d.r, d.r, '#7E9EA9');
          ctx.restore();
        }
      }
      ctx.save();
      ctx.globalAlpha = 0.04;
      for (const dx of [kaca.x + 30, kaca.x + 110]) {
        for (let i = 0; i < kaca.h; i++)
          kotak(ctx, dx + (kaca.h - i) * 0.5, kaca.y + i, 3, 1, '#FFFFFF');
      }
      ctx.restore();
    },
  };
}
