import type { FaseWaktu, KategoriCuaca, KeadaanAdegan } from '@/tipe';
import { buatAcak, rentang } from '../acak';
import { cincin, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import type { Lentera } from '../latar/daftar';
import { kedipLampu, pendar } from './pendar';
import { lampuGantungMenyala, lampuMejaMenyala, type Konteks } from './konteks';

const MULTIPLY: Record<FaseWaktu, string> = {
  pagi: '#DCC8C4',
  siang: '#F4E9DE',
  sore: '#BE9490',
  malam: '#6A4C5E',
};

const KEKUATAN: Record<FaseWaktu, number> = { pagi: 1, siang: 1, sore: 1, malam: 0.7 };

const SCREEN: Partial<Record<FaseWaktu, [string, number]>> = {
  pagi: ['#F0CB87', 0.06],
  sore: ['#F2A65A', 0.1],
  malam: ['#8A4A2A', 0.08],
};

const CUACA: Partial<Record<KategoriCuaca, string>> = {
  berawan: '#D0D0DA',
  hujan: '#B8B8C8',
  badai: '#A0A0B4',
};

export function terapkanTint(ctx: Ctx, k: KeadaanAdegan, topeng: HTMLCanvasElement | null = null) {
  const { lebar, tinggi } = MANIFEST.stage;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = KEKUATAN[k.fase];
  kotak(ctx, 0, 0, lebar, tinggi, MULTIPLY[k.fase]);
  ctx.globalAlpha = 1;
  const cuaca = CUACA[k.kategori];
  if (k.fase !== 'malam' && cuaca) kotak(ctx, 0, 0, lebar, tinggi, cuaca);
  const sc = SCREEN[k.fase];
  if (sc) {
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = sc[1];
    kotak(ctx, 0, 0, lebar, tinggi, sc[0]);
  }
  ctx.restore();
  if (topeng) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(topeng, 0, 0);
    ctx.restore();
    return;
  }
  const { kaca } = MANIFEST.jendela;
  ctx.clearRect(kaca.x, kaca.y, kaca.w, kaca.h);
}

const REDUP: Partial<Record<FaseWaktu, string>> = {
  pagi: '#9A8CA2',
  siang: '#84789A',
  sore: '#B4A0AC',
};

/** Teras sudah teduh oleh atap balkon, jadi peredupannya lebih ringan. */
const REDUP_TERAS: typeof REDUP = {
  pagi: '#BEB2C4',
  siang: '#B2A8C2',
  sore: '#D0C2CC',
};

/** Digambar sebelum cahaya lampu agar lampu tetap menyala terang. */
export function terapkanRedup(ctx: Ctx, k: KeadaanAdegan) {
  const warna = (k.latar === 'kamar' ? REDUP : REDUP_TERAS)[k.fase];
  if (!k.redup || !warna) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = k.latar === 'kamar' || k.kategori === 'cerah' ? 1 : 0.5;
  kotak(ctx, 0, 0, MANIFEST.stage.lebar, MANIFEST.stage.tinggi, warna);
  ctx.restore();
}

export function gambarGlow(
  ctx: Ctx,
  k: KeadaanAdegan,
  bara: [number, number] | null,
  hisap: boolean,
  lentera: Lentera[] | null = null,
  t = 0,
) {
  if (lentera) {
    if (lampuMejaMenyala(k))
      lentera.forEach((l, i) => {
        const nyala = kedipLampu(t, i);
        pendar(ctx, l.x, l.y, 40, l.warna, 0.5 * nyala);
        pendar(ctx, l.x, l.y, 14, l.warna, 0.75 * nyala);
      });
  } else if (lampuGantungMenyala(k)) {
    const [cx, cy] = MANIFEST.lampuGantung.pusatCahaya;
    pendar(ctx, cx, cy, 62, '#ECB040', 0.45);
  }
  if (lampuMejaMenyala(k)) {
    const [cx, cy] = MANIFEST.lampuMeja.pusatCahaya;
    pendar(ctx, cx, cy, 64, '#F0A050', 0.34);
    pendar(ctx, cx, cy, 40, '#F0B860', 0.4);
    pendar(ctx, cx, cy, 16, '#FFE0A0', 0.45);
  }
  const { layar } = MANIFEST.laptop;
  const lx = layar.x + layar.w / 2;
  const ly = layar.y + layar.h / 2;
  if (lentera) {
    if (k.fase === 'malam') pendar(ctx, lx, ly, 30, '#5E9EC8', 0.12);
  } else if (k.pose === 'kerja') cincin(ctx, lx, ly, [6, 12, 20], [0.16, 0.11, 0.07], '#7E9EA9');
  else cincin(ctx, lx, ly, [4, 8], [0.08, 0.055], '#7E9EA9');
  if (bara) cincin(ctx, bara[0], bara[1], [2, 4], [0.5, 0.25], '#ECB040', hisap ? 1 : 0.6);
}

export function gambarBerkas(ctx: Ctx, k: KeadaanAdegan) {
  if (k.kategori !== 'cerah' || k.kabut || k.fase === 'malam') return;
  const geser = k.fase === 'pagi' ? 40 : k.fase === 'sore' ? -40 : 0;
  const warna = k.fase === 'siang' ? '#FFFFFF' : '#F0CB87';
  ctx.save();
  ctx.globalAlpha = k.fase === 'siang' ? 0.05 : 0.07;
  const { kaca } = MANIFEST.jendela;
  const y0 = kaca.y + kaca.h;
  const y1 = 230;
  const pita: [number, number][] = [
    [160, 36],
    [226, 30],
  ];
  for (const [x0, lebar] of pita) {
    for (let y = y0; y < y1; y++) {
      const dx = (geser * (y - y0)) / (y1 - y0);
      kotak(ctx, x0 + dx, y, lebar, 1, warna);
    }
  }
  ctx.restore();
}

export function buatDebu(seed: number) {
  const acak = buatAcak(seed + 99);
  const butir = Array.from({ length: 12 }, () => ({
    x: rentang(acak, 150, 330),
    y: rentang(acak, 40, 200),
    fase: rentang(acak, 0, 6.28),
    v: rentang(acak, 2, 5),
    a: rentang(acak, 0.25, 0.55),
  }));
  return {
    perbarui({ dt, gerak }: Konteks) {
      if (!gerak) return;
      for (const b of butir) {
        b.y -= b.v * 0.3 * dt;
        b.fase += dt;
        b.x += Math.sin(b.fase) * 3 * dt;
        if (b.y < 40) {
          b.y = 200;
          b.x = rentang(acak, 150, 330);
        }
      }
    },
    gambar(ctx: Ctx, { gerak }: Konteks) {
      if (!gerak) return;
      ctx.save();
      for (const b of butir) {
        ctx.globalAlpha = b.a;
        kotak(ctx, b.x, b.y, 1, 1, '#F0CB87');
      }
      ctx.restore();
    },
  };
}
