import type { FaseWaktu, KeadaanAdegan } from '@/tipe';
import { buatAcak, bulat } from '../acak';
import { buatKanvas, campur, cincin, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { lampuJalanMenyala, type Konteks } from './konteks';

const WARNA_JAUH: Record<FaseWaktu, string> = {
  pagi: '#6F838D',
  siang: '#6F838D',
  sore: '#3A3550',
  malam: '#18273B',
};
const WARNA_DEKAT: Record<FaseWaktu, string> = {
  pagi: '#546A7A',
  siang: '#546A7A',
  sore: '#2C243E',
  malam: '#110F17',
};
const WARNA_TROTOAR: Record<FaseWaktu, string> = {
  pagi: '#445267',
  siang: '#445267',
  sore: '#2C243E',
  malam: '#18273B',
};
const PERSEN_NYALA: Record<FaseWaktu, number> = { pagi: 0, siang: 0, sore: 0.15, malam: 0.35 };

interface Gedung {
  x: number;
  w: number;
  h: number;
}

interface Jendela {
  x: number;
  y: number;
}

function buatGedung(
  acak: ReturnType<typeof buatAcak>,
  wMin: number,
  wMaks: number,
  hMin: number,
  hMaks: number,
): Gedung[] {
  const { kaca } = MANIFEST.jendela;
  const hasil: Gedung[] = [];
  let x = kaca.x - 6;
  while (x < kaca.x + kaca.w) {
    const w = bulat(acak, wMin, wMaks);
    hasil.push({ x, w, h: bulat(acak, hMin, hMaks) });
    x += w + bulat(acak, 0, 2);
  }
  return hasil;
}

function daftarJendela(gedung: Gedung[], dasarY: number): Jendela[] {
  const hasil: Jendela[] = [];
  for (const g of gedung) {
    const atas = dasarY - g.h;
    for (let y = atas + 4; y < dasarY - 4; y += 5) {
      for (let x = g.x + 2; x < g.x + g.w - 3; x += 4) hasil.push({ x, y });
    }
  }
  return hasil;
}

function seedTanggal(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function buatKota() {
  const { kaca } = MANIFEST.jendela;
  const dasarY = MANIFEST.jalan.trotoarY;
  const acak = buatAcak(1945);
  const jauh = buatGedung(acak, 10, 24, 30, 80);
  const dekat = buatGedung(acak, 14, 30, 18, 50);
  const jendelaJauh = daftarJendela(jauh, dasarY);
  const jendelaDekat = daftarJendela(dekat, dasarY);
  const semuaJendela = [...jendelaJauh, ...jendelaDekat];
  const acakTanggal = buatAcak(seedTanggal());
  const ambang = semuaJendela.map(() => acakTanggal());
  const balik = new Set<number>();
  let timerBerkedip = 4;
  const cache = new Map<FaseWaktu, HTMLCanvasElement>();

  function render(fase: FaseWaktu): HTMLCanvasElement {
    const ada = cache.get(fase);
    if (ada) return ada;
    const [kanvas, ctx] = buatKanvas(MANIFEST.stage.lebar, MANIFEST.stage.tinggi);
    const gelap = campur(WARNA_JAUH[fase], '#000000', 0.25);
    const gelapDekat = campur(WARNA_DEKAT[fase], '#000000', 0.3);
    for (const g of jauh) kotak(ctx, g.x, dasarY - g.h, g.w, g.h, WARNA_JAUH[fase]);
    for (const g of jauh)
      kotak(ctx, g.x, dasarY - g.h, g.w, 1, campur(WARNA_JAUH[fase], '#FFFFFF', 0.1));
    for (const j of jendelaJauh) kotak(ctx, j.x, j.y, 2, 2, gelap);
    for (const g of dekat) kotak(ctx, g.x, dasarY - g.h, g.w, g.h, WARNA_DEKAT[fase]);
    for (const g of dekat)
      kotak(ctx, g.x, dasarY - g.h, g.w, 1, campur(WARNA_DEKAT[fase], '#FFFFFF', 0.1));
    for (const j of jendelaDekat) kotak(ctx, j.x, j.y, 2, 2, gelapDekat);
    const tr = WARNA_TROTOAR[fase];
    kotak(ctx, kaca.x, dasarY, kaca.w, MANIFEST.jalan.garisDasarY - dasarY + 6, tr);
    kotak(ctx, kaca.x, dasarY, kaca.w, 1, campur(tr, '#FFFFFF', 0.12));
    for (let x = kaca.x; x < kaca.x + kaca.w; x += 24)
      kotak(ctx, x, dasarY + 8, 1, 8, campur(tr, '#000000', 0.25));
    for (const lj of MANIFEST.lampuJalan) {
      kotak(ctx, lj.x, dasarY - 28, 1, 30, WARNA_DEKAT[fase]);
      kotak(ctx, lj.x - 1, dasarY + 1, 3, 2, WARNA_DEKAT[fase]);
      kotak(ctx, lj.x, dasarY - 28, 5, 1, WARNA_DEKAT[fase]);
    }
    cache.set(fase, kanvas);
    return kanvas;
  }

  function menyala(i: number, fase: FaseWaktu): boolean {
    const asli = ambang[i] < PERSEN_NYALA[fase];
    return balik.has(i) ? !asli : asli;
  }

  return {
    perbarui({ dt, gerak, acak: acakMesin }: Konteks) {
      if (!gerak) return;
      timerBerkedip -= dt;
      if (timerBerkedip > 0) return;
      timerBerkedip = 4;
      const n = bulat(acakMesin, 1, 2);
      for (let i = 0; i < n; i++) {
        const idx = Math.floor(acakMesin() * semuaJendela.length);
        if (balik.has(idx)) balik.delete(idx);
        else balik.add(idx);
      }
    },

    gambar(ctx: Ctx, k: KeadaanAdegan) {
      ctx.drawImage(render(k.fase), 0, 0);
      if (PERSEN_NYALA[k.fase] <= 0) return;
      semuaJendela.forEach((j, i) => {
        if (menyala(i, k.fase)) kotak(ctx, j.x, j.y, 2, 2, i % 2 === 0 ? '#ECB040' : '#D0A24E');
      });
    },

    gambarLampuJalan(ctx: Ctx, k: KeadaanAdegan) {
      const nyala = lampuJalanMenyala(k);
      for (const lj of MANIFEST.lampuJalan) {
        const y = MANIFEST.jalan.trotoarY - 28;
        kotak(ctx, lj.x + 3, y + 1, 3, 2, nyala ? '#D0A24E' : '#787176');
        if (nyala) cincin(ctx, lj.x + 4, y + 2, [4, 9, 15], [0.22, 0.14, 0.08], '#D0A24E');
      }
    },
  };
}
