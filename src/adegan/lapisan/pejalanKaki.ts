import type { FaseWaktu, KeadaanAdegan } from '@/tipe';
import { buatAcak, bulat, rentang, type Acak } from '../acak';
import { kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { bangunSprite, type SpriteTerbangun } from '../sprite/format';
import { buatSpritePayung, buatSpritePejalanKaki } from '../sprite/pejalanKaki';
import type { Konteks } from './konteks';

const WARNA_SILUET: Record<FaseWaktu, string> = {
  pagi: '#283E5D',
  siang: '#283E5D',
  sore: '#150F1E',
  malam: '#305169',
};

interface Orang {
  x: number;
  arah: 1 | -1;
  kecepatan: number;
  varian: 0 | 1 | 2;
  fase: number;
}

function jedaSpawn(k: KeadaanAdegan, acak: Acak): number {
  if (k.kategori === 'badai') return rentang(acak, 8, 15);
  if (k.fase === 'malam') return rentang(acak, 5, 12);
  return rentang(acak, 2.5, 7);
}

export function buatPejalanKaki(seed: number) {
  const acak = buatAcak(seed);
  const { kaca } = MANIFEST.jendela;
  const orang: Orang[] = [
    {
      x: 170,
      arah: 1,
      kecepatan: rentang(acak, 12, 20),
      varian: bulat(acak, 0, 2) as 0 | 1 | 2,
      fase: 0,
    },
    {
      x: 280,
      arah: -1,
      kecepatan: rentang(acak, 12, 20),
      varian: bulat(acak, 0, 2) as 0 | 1 | 2,
      fase: 1,
    },
  ];
  let timer = rentang(acak, 1, 3);
  const sprite = new Map<string, SpriteTerbangun>();

  function ambilSprite(varian: number, warna: string): SpriteTerbangun {
    const kunci = `${varian}:${warna}`;
    let s = sprite.get(kunci);
    if (!s) {
      s = bangunSprite(buatSpritePejalanKaki(varian as 0 | 1 | 2, warna));
      sprite.set(kunci, s);
    }
    return s;
  }

  function ambilPayung(warna: string): SpriteTerbangun {
    const kunci = `payung:${warna}`;
    let s = sprite.get(kunci);
    if (!s) {
      s = bangunSprite(buatSpritePayung(warna));
      sprite.set(kunci, s);
    }
    return s;
  }

  return {
    perbarui({ k, dt, gerak }: Konteks) {
      if (!gerak) return;
      for (const o of orang) o.x += o.arah * o.kecepatan * dt;
      for (let i = orang.length - 1; i >= 0; i--) {
        const o = orang[i];
        if (o.x < kaca.x - 16 || o.x > kaca.x + kaca.w + 16) orang.splice(i, 1);
      }
      timer -= dt;
      if (timer <= 0) {
        timer = jedaSpawn(k, acak);
        if (orang.length < MANIFEST.pejalanKaki.maks) {
          const arah: 1 | -1 = acak() < 0.5 ? 1 : -1;
          orang.push({
            x: arah === 1 ? kaca.x - 12 : kaca.x + kaca.w + 12,
            arah,
            kecepatan: rentang(acak, 12, 20),
            varian: bulat(acak, 0, 2) as 0 | 1 | 2,
            fase: bulat(acak, 0, 3),
          });
        }
      }
    },

    gambar(ctx: Ctx, { k, t, gerak }: Konteks) {
      const warna = WARNA_SILUET[k.fase];
      const berpayung = k.kategori === 'hujan' || k.kategori === 'badai';
      const warnaPayung = k.fase === 'malam' ? '#1D3156' : '#395B70';
      const atas = MANIFEST.jalan.garisDasarY - MANIFEST.pejalanKaki.frameH;
      for (const o of orang) {
        const s = ambilSprite(o.varian, warna);
        const indeks = gerak ? Math.floor(t * 6) + o.fase : 1;
        const x = Math.round(o.x - s.lebar / 2);
        ctx.drawImage(s.frame('jalan', indeks % 4, o.arah === -1), x, atas);
        if (berpayung) {
          const p = ambilPayung(warnaPayung);
          const px = Math.round(o.x - 10);
          ctx.drawImage(p.frame('diam', 0), px, atas - 3);
          kotak(ctx, Math.round(o.x), atas + 5, 1, 9, warnaPayung);
        }
      }
    },
  };
}
