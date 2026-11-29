import type { FaseWaktu, KeadaanAdegan } from '@/tipe';
import { buatAcak, bulat, rentang, type Acak } from '../acak';
import { campur, gelapkan, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { PALET } from '../palet';
import { bangunSprite, type SpriteTerbangun } from '../sprite/format';
import {
  buatSpritePayung,
  buatSpritePejalanKaki,
  JUMLAH_VARIAN_PEJALAN,
  LEBAR_PAYUNG,
  TINGGI_PAYUNG,
  type VarianPejalan,
  type WarnaPejalan,
} from '../sprite/pejalanKaki';
import type { Konteks } from './konteks';

const WARNA_SILUET: Record<FaseWaktu, string> = {
  pagi: '#283E5D',
  siang: '#283E5D',
  sore: '#150F1E',
  malam: '#305169',
};

const SINAR_TEPI: Record<FaseWaktu, [string, number]> = {
  pagi: ['#BFE3EE', 0.3],
  siang: ['#BFE3EE', 0.3],
  sore: ['#C2607A', 0.45],
  malam: ['#D0A24E', 0.45],
};

const WARNA_PAYUNG = [PALET.biru4, PALET.merahTua, PALET.teal1, PALET.coklat];

function warnaPejalan(fase: FaseWaktu): WarnaPejalan {
  const dasar = WARNA_SILUET[fase];
  const [sinar, kuat] = SINAR_TEPI[fase];
  return {
    dasar,
    bayang: gelapkan(dasar, 0.65),
    tepi: campur(dasar, sinar, kuat),
    aksen: campur(dasar, PALET.merah, 0.4),
  };
}

interface Orang {
  x: number;
  arah: 1 | -1;
  kecepatan: number;
  varian: VarianPejalan;
  payung: number;
  fase: number;
}

function jedaSpawn(k: KeadaanAdegan, acak: Acak): number {
  if (k.kategori === 'badai') return rentang(acak, 8, 15);
  if (k.fase === 'malam') return rentang(acak, 5, 12);
  return rentang(acak, 2.5, 7);
}

function orangBaru(acak: Acak, x: number, arah: 1 | -1, fase: number): Orang {
  return {
    x,
    arah,
    kecepatan: rentang(acak, 12, 20),
    varian: bulat(acak, 0, JUMLAH_VARIAN_PEJALAN - 1) as VarianPejalan,
    payung: bulat(acak, 0, WARNA_PAYUNG.length - 1),
    fase,
  };
}

export function buatPejalanKaki(seed: number) {
  const acak = buatAcak(seed);
  const { kaca } = MANIFEST.jendela;
  const orang: Orang[] = [orangBaru(acak, 170, 1, 0), orangBaru(acak, 280, -1, 1)];
  let timer = rentang(acak, 1, 3);
  const sprite = new Map<string, SpriteTerbangun>();

  function ambil(kunci: string, buat: () => SpriteTerbangun): SpriteTerbangun {
    let s = sprite.get(kunci);
    if (!s) {
      s = buat();
      sprite.set(kunci, s);
    }
    return s;
  }

  function warnaPayung(o: Orang, fase: FaseWaktu): [string, string, string] {
    const dasar = WARNA_PAYUNG[o.payung];
    const w =
      fase === 'malam' ? gelapkan(dasar, 0.7) : fase === 'sore' ? gelapkan(dasar, 0.6) : dasar;
    const sinar = fase === 'malam' ? PALET.emas : PALET.cahaya;
    return [w, gelapkan(w, 0.7), campur(w, sinar, 0.35)];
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
          const x = arah === 1 ? kaca.x - 12 : kaca.x + kaca.w + 12;
          orang.push(orangBaru(acak, x, arah, bulat(acak, 0, 3)));
        }
      }
    },

    gambar(ctx: Ctx, { k, t, gerak }: Konteks) {
      const w = warnaPejalan(k.fase);
      const berpayung = k.kategori === 'hujan' || k.kategori === 'badai';
      const atas = MANIFEST.jalan.garisDasarY - MANIFEST.pejalanKaki.frameH;
      for (const o of orang) {
        const s = ambil(`${o.varian}:${k.fase}`, () =>
          bangunSprite(buatSpritePejalanKaki(o.varian, w)),
        );
        const indeks = gerak ? Math.floor(t * 6) + o.fase : 1;
        const x = Math.round(o.x - s.lebar / 2);
        ctx.drawImage(s.frame('jalan', indeks % 4, o.arah === -1), x, atas);
        if (!berpayung) continue;
        const [pu, pb, ps] = warnaPayung(o, k.fase);
        const p = ambil(`payung:${pu}`, () => bangunSprite(buatSpritePayung(pu, pb, ps)));
        const py = atas - 4;
        const gx = Math.round(o.x) + o.arah;
        kotak(ctx, gx, py + TINGGI_PAYUNG - 1, 1, 13, pb);
        kotak(ctx, gx - o.arah, py + TINGGI_PAYUNG + 12, 1, 1, pb);
        ctx.drawImage(p.frame('diam', 0, o.arah === -1), Math.round(o.x - LEBAR_PAYUNG / 2), py);
      }
    },
  };
}
