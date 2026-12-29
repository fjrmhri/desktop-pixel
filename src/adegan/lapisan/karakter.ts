import type { Pose } from '@/tipe';
import { buatAcak, rentang } from '../acak';
import { campur, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { bangunSprite } from '../sprite/format';
import { SPRITE_KARAKTER } from '../sprite/karakter';
import type { Konteks } from './konteks';

interface Asap {
  x: number;
  y: number;
  umur: number;
  umurMaks: number;
  fase: number;
  v: number;
}

const MAKS_ASAP = 30;

export function buatKarakter(seed: number) {
  const sprite = bangunSprite(SPRITE_KARAKTER);
  const acak = buatAcak(seed + 11);
  const asap: Asap[] = [];
  let indeksLalu = -1;
  let poseLalu: Pose = 'kerja';
  let timerTipis = 0;

  function indeks(pose: Pose, t: number, gerak: boolean): number {
    if (!gerak) return 0;
    return Math.floor(t * sprite.fps(pose)) % sprite.jumlahFrame(pose);
  }

  function tambah(x: number, y: number, umur: number) {
    if (asap.length >= MAKS_ASAP) asap.shift();
    asap.push({
      x,
      y,
      umur: 0,
      umurMaks: umur,
      fase: rentang(acak, 0, 6.28),
      v: rentang(acak, 6, 10),
    });
  }

  function posisiAnchor(pose: Pose, idx: number, kunci: string): [number, number] | null {
    const a = sprite.anchor(pose, idx, kunci);
    if (!a) return null;
    return [MANIFEST.karakter.x + a[0], MANIFEST.karakter.y + a[1]];
  }

  return {
    perbarui({ k, dt, t, gerak }: Konteks) {
      const idx = indeks(k.pose, t, gerak);
      if (!gerak) {
        asap.length = 0;
        indeksLalu = idx;
        poseLalu = k.pose;
        return;
      }
      if (k.pose !== poseLalu) {
        asap.length = 0;
        indeksLalu = -1;
        poseLalu = k.pose;
      }
      if (k.pose === 'istirahat') {
        timerTipis -= dt;
        const ujung = posisiAnchor('istirahat', idx, 'ujungRokok');
        if (ujung && timerTipis <= 0) {
          timerTipis = 0.25;
          tambah(ujung[0], ujung[1] - 1, rentang(acak, 2, 3));
        }
        if (idx !== indeksLalu) {
          const kepala = posisiAnchor('istirahat', idx, 'embus');
          if (kepala)
            for (let i = 0; i < 6; i++)
              tambah(kepala[0] + rentang(acak, 4, 12), kepala[1] - i, rentang(acak, 2, 3));
        }
      }
      indeksLalu = idx;
      for (let i = asap.length - 1; i >= 0; i--) {
        const a = asap[i];
        a.umur += dt;
        if (a.umur >= a.umurMaks) {
          asap.splice(i, 1);
          continue;
        }
        a.y -= a.v * dt;
        a.x += Math.sin(a.umur * 3 + a.fase) * 4 * dt;
      }
    },

    gambar(ctx: Ctx, { k, t, gerak }: Konteks) {
      const idx = indeks(k.pose, t, gerak);
      ctx.drawImage(sprite.frame(k.pose, idx), MANIFEST.karakter.x, MANIFEST.karakter.y);
    },

    gambarAsap(ctx: Ctx, { k, gerak }: Konteks) {
      if (k.pose !== 'istirahat') return;
      if (!gerak) {
        const ujung = posisiAnchor('istirahat', 0, 'ujungRokok');
        if (!ujung) return;
        ctx.save();
        for (let i = 0; i < 7; i++) {
          const u = i < 2 ? 1 : i < 5 ? 2 : 3;
          ctx.globalAlpha = 0.85 - i * 0.09;
          kotak(
            ctx,
            ujung[0] + Math.sin(i * 1.3) * 2.5 - Math.floor(u / 2),
            ujung[1] - 3 - i * 4,
            u,
            u,
            campur('#787176', '#897A6D', i / 6),
          );
        }
        ctx.restore();
        return;
      }
      ctx.save();
      for (const a of asap) {
        const f = a.umur / a.umurMaks;
        ctx.globalAlpha = 0.85 * (1 - f);
        const u = f > 0.6 ? 3 : f > 0.25 ? 2 : 1;
        kotak(ctx, a.x, a.y, u, u, campur('#787176', '#897A6D', f));
      }
      ctx.restore();
    },

    anchorBara(pose: Pose, t: number, gerak: boolean): [number, number] | null {
      if (pose !== 'istirahat') return null;
      const idx = indeks(pose, t, gerak);
      return posisiAnchor('istirahat', idx, 'ujungRokok');
    },

    hisap(pose: Pose, t: number, gerak: boolean): boolean {
      if (pose !== 'istirahat') return false;
      const idx = indeks(pose, t, gerak);
      return posisiAnchor(pose, idx, 'hisap') !== null;
    },
  };
}
