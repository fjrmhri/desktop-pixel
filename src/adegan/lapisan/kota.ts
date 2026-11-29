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

type JenisAtap = 'tandon' | 'antena' | 'ac' | 'pagar';

interface Atap {
  jenis: JenisAtap;
  x: number;
  y: number;
  w: number;
}

function buatAtap(
  gedung: Gedung[],
  dasarY: number,
  acak: ReturnType<typeof buatAcak>,
  pilihan: (JenisAtap | null)[],
): Atap[] {
  const hasil: Atap[] = [];
  for (const g of gedung) {
    const jenis = pilihan[bulat(acak, 0, pilihan.length - 1)];
    if (!jenis) continue;
    if (jenis === 'tandon' && g.w < 12) continue;
    hasil.push({ jenis, x: g.x + bulat(acak, 2, Math.max(2, g.w - 8)), y: dasarY - g.h, w: g.w });
  }
  return hasil;
}

function gambarAtap(ctx: Ctx, a: Atap, warna: string, fase: FaseWaktu) {
  const gelap = campur(warna, '#000000', 0.2);
  const terang = campur(warna, '#FFFFFF', 0.12);
  if (a.jenis === 'tandon') {
    kotak(ctx, a.x, a.y - 3, 1, 3, gelap);
    kotak(ctx, a.x + 5, a.y - 3, 1, 3, gelap);
    kotak(ctx, a.x, a.y - 9, 6, 6, warna);
    kotak(ctx, a.x, a.y - 9, 6, 1, terang);
    kotak(ctx, a.x + 1, a.y - 10, 4, 1, warna);
    kotak(ctx, a.x, a.y - 6, 6, 1, gelap);
  } else if (a.jenis === 'antena') {
    kotak(ctx, a.x + 2, a.y - 9, 1, 9, gelap);
    kotak(ctx, a.x, a.y - 7, 5, 1, gelap);
    kotak(ctx, a.x + 1, a.y - 4, 3, 1, gelap);
    if (fase === 'malam' || fase === 'sore') kotak(ctx, a.x + 2, a.y - 10, 1, 1, '#863940');
  } else if (a.jenis === 'ac') {
    kotak(ctx, a.x, a.y - 3, 4, 3, warna);
    kotak(ctx, a.x, a.y - 3, 4, 1, terang);
    kotak(ctx, a.x + 1, a.y - 2, 2, 1, gelap);
  } else {
    const panjang = Math.min(a.w - 2, 12);
    for (let x = a.x - 2; x < a.x - 2 + panjang; x += 3) kotak(ctx, x, a.y - 3, 1, 3, gelap);
    kotak(ctx, a.x - 2, a.y - 3, panjang, 1, gelap);
  }
}

const CANGKIR = ['.######.', '.#....##', '.#....#.', '.#....##', '..####..'];

function gambarPapan(ctx: Ctx, p: { x: number; y: number }, warna: string, fase: FaseWaktu) {
  const gelap = campur(warna, '#000000', 0.25);
  kotak(ctx, p.x + 2, p.y + 7, 1, 3, gelap);
  kotak(ctx, p.x + 8, p.y + 7, 1, 3, gelap);
  kotak(ctx, p.x, p.y, 11, 7, gelap);
  const nyala = fase === 'malam' || fase === 'sore';
  const garis = nyala ? '#70AAAF' : campur(warna, '#FFFFFF', 0.15);
  CANGKIR.forEach((b, j) => {
    for (let i = 0; i < b.length; i++) {
      if (b[i] === '#') kotak(ctx, p.x + 1 + i, p.y + 1 + j, 1, 1, garis);
    }
  });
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
  const acakAtap = buatAcak(1946);
  const atapJauh = buatAtap(jauh, dasarY, acakAtap, ['tandon', 'antena', 'antena', null, null]);
  const atapDekat = buatAtap(dekat, dasarY, acakAtap, ['ac', 'pagar', null, null]);
  const tertinggi = dekat
    .filter((g) => g.w >= 16 && g.x > kaca.x + 20 && g.x + g.w < kaca.x + kaca.w - 10)
    .sort((a, b) => b.h - a.h)[0];
  const papan = tertinggi
    ? { x: tertinggi.x + Math.floor(tertinggi.w / 2) - 5, y: dasarY - tertinggi.h - 9 }
    : null;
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
    for (const a of atapJauh) gambarAtap(ctx, a, WARNA_JAUH[fase], fase);
    for (const g of dekat) kotak(ctx, g.x, dasarY - g.h, g.w, g.h, WARNA_DEKAT[fase]);
    for (const g of dekat)
      kotak(ctx, g.x, dasarY - g.h, g.w, 1, campur(WARNA_DEKAT[fase], '#FFFFFF', 0.1));
    for (const j of jendelaDekat) kotak(ctx, j.x, j.y, 2, 2, gelapDekat);
    const sisiTerang = campur(WARNA_DEKAT[fase], '#FFFFFF', 0.06);
    for (const g of dekat) kotak(ctx, g.x, dasarY - g.h + 1, 1, g.h - 1, sisiTerang);
    for (const a of atapDekat) gambarAtap(ctx, a, WARNA_DEKAT[fase], fase);
    if (papan) gambarPapan(ctx, papan, WARNA_DEKAT[fase], fase);
    const tr = WARNA_TROTOAR[fase];
    kotak(ctx, kaca.x, dasarY, kaca.w, MANIFEST.jalan.garisDasarY - dasarY + 6, tr);
    kotak(ctx, kaca.x, dasarY, kaca.w, 1, campur(tr, '#FFFFFF', 0.12));
    for (let x = kaca.x; x < kaca.x + kaca.w; x += 24)
      kotak(ctx, x, dasarY + 8, 1, 8, campur(tr, '#000000', 0.25));
    const tiang = WARNA_DEKAT[fase];
    const kilap = campur(tiang, '#FFFFFF', 0.18);
    for (const lj of MANIFEST.lampuJalan) {
      const y = dasarY - 28;
      kotak(ctx, lj.x, y, 1, 30, tiang);
      kotak(ctx, lj.x + 1, y + 2, 1, 26, kilap);
      kotak(ctx, lj.x - 1, dasarY - 1, 4, 3, tiang);
      kotak(ctx, lj.x - 1, dasarY - 1, 4, 1, kilap);
      kotak(ctx, lj.x, y - 2, 1, 2, tiang);
      kotak(ctx, lj.x + 1, y - 3, 2, 1, tiang);
      kotak(ctx, lj.x + 3, y - 2, 1, 1, tiang);
      kotak(ctx, lj.x + 2, y - 1, 5, 1, tiang);
      kotak(ctx, lj.x + 2, y, 1, 3, tiang);
      kotak(ctx, lj.x + 6, y, 1, 3, tiang);
      kotak(ctx, lj.x + 2, y + 3, 5, 1, tiang);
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
        if (!menyala(i, k.fase)) return;
        const warna = i % 9 === 4 ? '#70AAAF' : i % 2 === 0 ? '#ECB040' : '#D0A24E';
        kotak(ctx, j.x, j.y, 2, 2, warna);
      });
      if (papan && (k.fase === 'malam' || k.fase === 'sore')) {
        cincin(ctx, papan.x + 5, papan.y + 3, [5, 9], [0.14, 0.06], '#70AAAF');
      }
    },

    gambarLampuJalan(ctx: Ctx, k: KeadaanAdegan) {
      const nyala = lampuJalanMenyala(k);
      for (const lj of MANIFEST.lampuJalan) {
        const y = MANIFEST.jalan.trotoarY - 28;
        kotak(ctx, lj.x + 3, y, 3, 3, nyala ? '#D0A24E' : '#787176');
        if (nyala) cincin(ctx, lj.x + 4, y + 1, [4, 9, 15], [0.22, 0.14, 0.08], '#D0A24E');
      }
    },
  };
}
