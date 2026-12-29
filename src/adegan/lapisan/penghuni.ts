import type { FaseWaktu, IdLatar, KeadaanAdegan } from '@/tipe';
import { buatAcak, rentang, type Acak } from '../acak';
import { buatKanvas, campur, garisPiksel, hexKeRgb, kotak, rgbKeHex, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { lampuMejaMenyala, type Konteks } from './konteks';
import { kedipLampu, pendar } from './pendar';

type IdPemandangan = Exclude<IdLatar, 'kamar'>;
type Warna = (hex: string) => string;

interface Lapisan {
  perbarui?: (c: Konteks) => void;
  gambar: (ctx: Ctx, c: Konteks, w: Warna) => void;
}

/** Sama dengan FASE di skrip/latar/pustaka.mjs: pengali warna terang dan bayang. */
const NADA: Record<FaseWaktu, [number[], number[]]> = {
  pagi: [
    [1.05, 0.96, 0.93],
    [0.8, 0.74, 0.92],
  ],
  siang: [
    [1.03, 1.02, 0.99],
    [0.88, 0.94, 1.06],
  ],
  sore: [
    [1.12, 0.79, 0.62],
    [0.62, 0.46, 0.7],
  ],
  malam: [
    [0.42, 0.49, 0.74],
    [0.24, 0.28, 0.52],
  ],
};

const REDUP = { cerah: 1, berawan: 0.88, hujan: 0.72, badai: 0.58 };
const HANGAT = '#FFCF73';

function pewarna(k: KeadaanAdegan, cache: Map<string, string>): Warna {
  const [terang, bayang] = NADA[k.fase];
  const redup = REDUP[k.kategori];
  return (hex) => {
    const kunci = `${k.fase}${k.kategori}${hex}`;
    let c = cache.get(kunci);
    if (!c) {
      const rgb = hexKeRgb(hex);
      const l = Math.min(1, ((rgb[0] * 0.35 + rgb[1] * 0.5 + rgb[2] * 0.15) / 255) * 1.5);
      const [r, g, b] = rgb.map((v, i) => v * (bayang[i] + (terang[i] - bayang[i]) * l) * redup);
      c = rgbKeHex(r, g, b);
      cache.set(kunci, c);
    }
    return c;
  };
}

const basah = (k: KeadaanAdegan) => k.kategori === 'hujan' || k.kategori === 'badai';

/** Menggambar benda di kanvas kecil, lalu menempelkannya bersama pantulan bergelombang. */
function buatPemantul(lebar: number, tinggi: number) {
  const [kanvas, ctx] = buatKanvas(lebar, tinggi);
  return (
    tujuan: Ctx,
    x: number,
    garisAir: number,
    t: number,
    lukis: (c: Ctx) => void,
    kuat = 0.4,
  ) => {
    ctx.clearRect(0, 0, lebar, tinggi);
    lukis(ctx);
    const kiri = Math.round(x);
    const y = Math.round(garisAir);
    tujuan.save();
    for (let j = 0; j < tinggi * 0.6; j++) {
      const sumber = tinggi - 1 - Math.floor(j * 1.4);
      if (sumber < 0) break;
      tujuan.globalAlpha = kuat * (1 - j / (tinggi * 0.7));
      const geser = Math.round(Math.sin(j * 0.9 + t * 2.4) * (0.6 + j * 0.09));
      tujuan.drawImage(kanvas, 0, sumber, lebar, 1, kiri + geser, y + j, lebar, 1);
    }
    tujuan.restore();
    tujuan.drawImage(kanvas, kiri, y - tinggi);
  };
}

function riakAir(ctx: Ctx, x: number, y: number, lebar: number, t: number, warna: string) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.5 + i / 3) % 1;
    ctx.globalAlpha = 0.5 * (1 - f);
    const w = Math.round(lebar * (0.4 + f * 0.8));
    kotak(ctx, x - w / 2, y + 1 + Math.round(f * 4), w, 1, warna);
  }
  ctx.restore();
}

function lintasan(acak: Acak, dari: number, ke: number, v: number, awal = acak()) {
  const jarak = ke - dari;
  return (t: number) => {
    const p = (awal + (t * v) / jarak) % 1;
    return v > 0 ? dari + p * jarak : ke + p * jarak;
  };
}

function penghuniFuji(acak: Acak): Lapisan {
  const pantul = buatPemantul(34, 26);
  const pantulKecil = buatPemantul(18, 10);
  const posisi = lintasan(acak, -40, 300, 3.2, 0.62);
  const posisiJauh = lintasan(acak, 60, 310, -1.5, 0.35);
  const angsa = Array.from({ length: 3 }, (_, i) => ({
    x: 196 + i * 13,
    y: 163 + (i % 2) * 5,
    fase: rentang(acak, 0, 6),
  }));
  interface Bunga {
    x: number;
    y: number;
    umur: number;
    warna: string;
    n: number;
  }
  const kembang: Bunga[] = [];
  let jeda = 1.5;
  const WARNA = ['#FF7D9C', '#FFD166', '#8CE0FF', '#C79BFF', '#9CF0A8'];

  function perahu(ctx: Ctx, t: number, w: Warna, nyala: boolean) {
    const g = w('#3a2a34');
    kotak(ctx, 5, 20, 24, 3, g);
    kotak(ctx, 2, 18, 5, 2, g);
    kotak(ctx, 27, 18, 5, 2, g);
    kotak(ctx, 6, 20, 22, 1, w('#8a5f45'));
    kotak(ctx, 7, 23, 20, 3, w('#5d4038'));
    // Kabin atap jerami
    kotak(ctx, 14, 12, 12, 2, w('#a87a4e'));
    kotak(ctx, 15, 11, 10, 1, w('#d6a566'));
    kotak(ctx, 15, 14, 10, 6, nyala ? '#FFD98A' : w('#d9b98a'));
    for (const x of [15, 18, 21, 24]) kotak(ctx, x, 14, 1, 6, g);
    // Nelayan mendayung
    const ayun = Math.sin(t * 1.6);
    const b = ayun > 0 ? 1 : 0;
    kotak(ctx, 7 + b, 9, 6, 1, w('#e8c98a'));
    kotak(ctx, 8 + b, 8, 4, 1, w('#f6dfa8'));
    kotak(ctx, 9 + b, 10, 3, 2, w('#e6b48f'));
    kotak(ctx, 8 + b, 12, 4, 5, w('#3f6f9c'));
    kotak(ctx, 8, 17, 4, 3, w('#2a2438'));
    garisPiksel(ctx, 11 + b, 13, 4 - Math.round(ayun * 2), 25, w('#a87a4e'));
    kotak(ctx, 28, 12, 1, 7, g);
    kotak(ctx, 27, 10, 3, 4, nyala ? '#FFB45E' : w('#e2563f'));
  }

  return {
    perbarui({ k, dt, gerak }) {
      if (!gerak || k.fase !== 'malam' || basah(k) || k.kabut) {
        kembang.length = 0;
        return;
      }
      jeda -= dt;
      if (jeda <= 0) {
        jeda = kembang.length % 3 === 2 ? rentang(acak, 5, 9) : rentang(acak, 0.7, 2);
        kembang.push({
          x: rentang(acak, 96, 296),
          y: rentang(acak, 48, 84),
          umur: 0,
          warna: WARNA[Math.floor(acak() * WARNA.length)],
          n: acak() < 0.4 ? 22 : 16,
        });
      }
      for (let i = kembang.length - 1; i >= 0; i--) {
        kembang[i].umur += dt;
        if (kembang[i].umur > 3.2) kembang.splice(i, 1);
      }
    },
    gambar(ctx, { k, t }, w) {
      const nyala = lampuMejaMenyala(k);
      for (const b of kembang) {
        const naik = b.umur / 0.9;
        if (naik < 1) {
          const y = 130 - (130 - b.y) * (1 - (1 - naik) ** 2);
          kotak(ctx, b.x, y, 1, 3, '#FFE9B0');
          continue;
        }
        const f = Math.min(1, (b.umur - 0.9) / 2.3);
        const r = 26 * (1 - (1 - f) ** 3);
        if (f < 0.35) pendar(ctx, b.x, b.y, 34, b.warna, 0.5 * (1 - f / 0.35));
        ctx.save();
        for (let ring = 0; ring < 3; ring++)
          for (let i = 0; i < b.n; i++) {
            const a = ((i + ring * 0.5) / b.n) * Math.PI * 2;
            const rr = r * (1 - ring * 0.3);
            const px = b.x + Math.cos(a) * rr;
            const py = b.y + Math.sin(a) * rr + f * f * 13;
            if (f > 0.55 && Math.sin(t * 22 + i * 3 + ring) < 0) continue;
            ctx.globalAlpha = 1 - f ** 2;
            kotak(ctx, px, py, 1, 1, ring === 0 ? b.warna : '#FFF3D0');
            ctx.globalAlpha *= 0.4;
            kotak(ctx, px - Math.cos(a) * 2, py - Math.sin(a) * 2, 1, 1, b.warna);
            if (py < 131) {
              ctx.globalAlpha = 0.3 * (1 - f);
              kotak(ctx, px + Math.sin(t * 5 + i) * 1.5, 133 + (131 - py) * 0.42, 2, 1, b.warna);
            }
          }
        ctx.restore();
      }
      const jauh = posisiJauh(t);
      pantulKecil(ctx, jauh, 143, t, (c) => {
        kotak(c, 1, 8, 15, 2, w('#54465a'));
        kotak(c, 5, 5, 7, 3, nyala ? '#FFD98A' : w('#c9a57c'));
        kotak(c, 4, 4, 9, 1, w('#8a6a58'));
      });
      if (!basah(k) && k.fase !== 'malam')
        for (const a of angsa) {
          const x = Math.round(a.x + Math.sin(t * 0.12 + a.fase) * 16);
          const kanan = Math.cos(t * 0.12 + a.fase) > 0;
          pantulKecil(ctx, x, a.y, t, (c) => {
            const u = (n: number, l: number) => (kanan ? n : 17 - n - l);
            kotak(c, u(3, 7), 7, 7, 3, w('#ffffff'));
            kotak(c, u(2, 2), 6, 2, 2, w('#dfe6f2'));
            kotak(c, u(9, 1), 3, 1, 5, w('#ffffff'));
            kotak(c, u(9, 3), 2, 3, 2, w('#ffffff'));
            kotak(c, u(12, 1), 3, 1, 1, w('#f09a4a'));
          });
        }
      const x = posisi(t);
      const y = 164 + (Math.sin(t * 1.3) > 0.3 ? 1 : 0);
      pantul(ctx, x, y, t, (c) => perahu(c, t, w, nyala));
      riakAir(ctx, x + 4, y, 22, t, w('#d6f2f8'));
      if (nyala) {
        pendar(ctx, x + 28, y - 14, 20, '#FF9A4A', 0.6 * kedipLampu(t, 1));
        pendar(ctx, x + 20, y - 9, 13, HANGAT, 0.4);
      }
    },
  };
}

const KIMONO: [string, string, string][] = [
  ['#D0698A', '#F0D9A0', '#C8453D'],
  ['#4D6F9C', '#E8C06A', '#3F6F9C'],
  ['#7A5A92', '#F0D9A0', '#8A5A9C'],
  ['#5B8A6A', '#E8E0C8', '#4F8A6A'],
  ['#C8793F', '#3F4A68', '#D08A3F'],
  ['#E6DCCB', '#B8434A', '#B8434A'],
];

function penghuniKyoto(acak: Acak): Lapisan {
  const orang = Array.from({ length: 7 }, (_, i) => ({
    z: rentang(acak, 1.35, 3.6),
    a: (i % 2 ? 1 : -1) * rentang(acak, 48, 124),
    arah: i % 3 === 0 ? -1 : 1,
    v: rentang(acak, 0.11, 0.17),
    fase: rentang(acak, 0, 6),
    gaya: KIMONO[i % KIMONO.length],
    payung: i % 3 === 1,
  }));

  function tubuh(
    ctx: Ctx,
    cx: number,
    y: number,
    t: number,
    langkah: number,
    menjauh: boolean,
    [kain, obi, warnaPayung]: [string, string, string],
    payung: boolean,
    w: Warna,
    malam: boolean,
  ) {
    const s = t / 28;
    const p = (n: number) => Math.max(1, Math.round(n * s));
    const lebar = Math.max(3, p(9));
    const kiri = Math.round(cx - lebar / 2);
    const naik = Math.abs(Math.sin(langkah)) > 0.6 ? Math.round(s) : 0;
    const atas = Math.round(y - t) - naik;
    const kepala = p(6);
    const rambut = w('#2a1d28');
    ctx.save();
    ctx.globalAlpha = 0.35;
    kotak(ctx, kiri - p(1), y - 1, lebar + p(2), Math.max(1, p(2)), '#1a1220');
    ctx.restore();
    // Kaki bergantian
    const maju = Math.sin(langkah) > 0;
    kotak(ctx, kiri + p(1), y - p(maju ? 3 : 4), p(3), p(3), w('#e8dccb'));
    kotak(ctx, kiri + lebar - p(4), y - p(maju ? 4 : 3), p(3), p(3), w('#e8dccb'));
    // Kimono
    const bawah = y - p(3);
    const pundak = atas + kepala + p(1);
    kotak(ctx, kiri, pundak, lebar, bawah - pundak, w(kain));
    kotak(ctx, kiri + lebar - p(2), pundak, p(2), bawah - pundak, w(campur(kain, '#201428', 0.35)));
    kotak(ctx, kiri, pundak, 1, bawah - pundak, w(campur(kain, '#FFFFFF', 0.25)));
    if (s > 0.55) {
      kotak(ctx, kiri - p(2), pundak + p(1), p(2), p(8), w(campur(kain, '#FFFFFF', 0.12)));
      kotak(ctx, kiri + lebar, pundak + p(1), p(2), p(8), w(campur(kain, '#201428', 0.3)));
      for (let i = 0; i < 3; i++)
        kotak(ctx, kiri + p(1 + i * 3), bawah - p(3 + (i % 2) * 3), 1, 1, w('#fff0dc'));
    }
    kotak(ctx, kiri, pundak + p(6), lebar, p(4), w(obi));
    if (menjauh) kotak(ctx, cx - p(2), pundak + p(5), p(4), p(5), w(campur(obi, '#201428', 0.2)));
    // Kepala
    const kx = Math.round(cx - kepala / 2);
    kotak(ctx, kx, atas, kepala, kepala, rambut);
    if (!menjauh) kotak(ctx, kx + 1, atas + p(2), Math.max(1, kepala - 2), p(4), w('#f0c3a0'));
    kotak(ctx, cx - p(1), atas - p(2), p(3), p(2), rambut);
    if (s > 0.6) kotak(ctx, kx + kepala - 1, atas, 1, 1, w('#f0708a'));
    if (payung) {
      const r = p(13);
      const py = atas - p(8);
      for (let j = 0; j < p(6); j++) {
        const f = (j + 1) / p(6);
        const setengah = Math.round(r * Math.sqrt(f));
        kotak(
          ctx,
          cx - setengah,
          py + j,
          setengah * 2 + 1,
          1,
          w(j === 0 ? '#F7E3BD' : campur(warnaPayung, '#201428', f * 0.3)),
        );
        for (const u of [-0.55, 0, 0.55])
          kotak(ctx, cx + setengah * u, py + j, 1, 1, w(campur(warnaPayung, '#FFE8C0', 0.35)));
      }
      kotak(ctx, cx, py + p(6), 1, p(4), w('#5a3a34'));
    } else if (malam && s > 0.5) {
      kotak(ctx, kiri - p(4), pundak + p(9), p(3), p(4), '#FFC766');
      pendar(ctx, kiri - p(3), pundak + p(11), p(15), '#FFB45E', 0.45);
    }
  }

  return {
    perbarui({ dt, gerak }) {
      if (!gerak) return;
      for (const o of orang) {
        o.z += o.arah * o.v * dt;
        o.fase += dt * 6.5;
        if (o.z > 4) o.arah = -1;
        if (o.z < 1.32) o.arah = 1;
      }
    },
    gambar(ctx, { k }, w) {
      const hujan = basah(k);
      [...orang]
        .sort((a, b) => b.z - a.z)
        .slice(k.kategori === 'badai' ? 4 : 0)
        .forEach((o) =>
          tubuh(
            ctx,
            Math.round(240 + o.a / o.z),
            Math.round(126 + 44 / o.z),
            Math.round(38 / o.z),
            o.fase,
            o.arah === 1,
            o.gaya,
            hujan || o.payung,
            w,
            k.fase === 'malam',
          ),
        );
    },
  };
}

function layar(ctx: Ctx, cx: number, s: number, warna: string, w: Warna, t: number) {
  const y = Math.round(s * 1.3) + 3;
  const angin = Math.sin(t * 0.8) > 0 ? 1 : 0;
  for (let j = 0; j < s; j++) {
    const f = j / s;
    const kiri = Math.round(j * 0.62 + Math.sin(f * Math.PI) * (1 + angin));
    kotak(
      ctx,
      cx - kiri - 1,
      y - s - 2 + j,
      kiri + 1,
      1,
      w(f > 0.7 ? campur(warna, '#8a7a9a', 0.25) : warna),
    );
    if (j > s * 0.2) {
      const kanan = Math.round((j - s * 0.2) * 0.5);
      kotak(ctx, cx + 1, y - s - 2 + j, kanan, 1, w(campur(warna, '#8a7a9a', 0.18)));
    }
  }
  if (s > 14) kotak(ctx, cx - Math.round(s * 0.42), y - 6, Math.round(s * 0.42), 1, w('#e8736a'));
  kotak(ctx, cx, y - s - 4, 1, s + 4, w('#6a5048'));
  kotak(ctx, cx + 1, y - s - 4 + angin, 3, 1, w('#d2503f'));
  const l = Math.round(s * 1.25);
  kotak(ctx, cx - l / 2, y - 2, l, 2, w('#f7efe0'));
  kotak(ctx, cx - l / 2 + 1, y, l - 2, 1, w('#b0564a'));
  return y + 1;
}

function penghuniAmalfi(acak: Acak): Lapisan {
  const kapal = [
    { s: 10, y: 118, x: lintasan(acak, -20, 300, 1.4, 0.4), warna: '#FFF0DC' },
    { s: 13, y: 124, x: lintasan(acak, -20, 300, -1.9, 0.2), warna: '#FFE2C8' },
    { s: 24, y: 140, x: lintasan(acak, -40, 290, 3, 0.55), warna: '#FFFAF0' },
  ].map((k) => ({ ...k, pantul: buatPemantul(k.s * 2 + 4, Math.round(k.s * 1.3) + 4) }));
  const pantulMotor = buatPemantul(30, 12);
  const motor = lintasan(acak, -120, 420, 24, 0.1);
  const tambat = [
    { x: 172, y: 160, c: '#2F7FAE' },
    { x: 94, y: 156, c: '#E8B04A' },
  ];

  return {
    gambar(ctx, { k, t }, w) {
      const nyala = lampuMejaMenyala(k);
      // Mercusuar di tanjung
      kotak(ctx, 122, 93, 5, 15, w('#fbeed4'));
      kotak(ctx, 125, 93, 2, 15, w('#c9b8b0'));
      kotak(ctx, 122, 98, 5, 2, w('#d2503f'));
      kotak(ctx, 121, 92, 7, 1, w('#5a5670'));
      kotak(ctx, 123, 89, 3, 3, nyala ? '#FFF2B8' : w('#8fb0c4'));
      kotak(ctx, 123, 88, 3, 1, w('#d2503f'));
      kotak(ctx, 117, 107, 15, 3, w('#94878a'));
      if (nyala) {
        const putar = Math.max(0, Math.cos(t * 1.1)) ** 6;
        pendar(ctx, 124, 90, 12 + 16, '#FFE9A8', 0.25 + 0.6 * putar);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const arah = Math.sin(t * 0.55);
        for (let i = 4; i < 70; i++) {
          ctx.globalAlpha = 0.2 * (1 - i / 70) * Math.abs(arah);
          const h = 1 + Math.floor(i / 9);
          kotak(ctx, 124 + Math.sign(arah) * i, 90 - Math.floor(h / 2), 1, h, '#FFE9A8');
        }
        ctx.restore();
      }
      for (const b of kapal) {
        const x = b.x(t);
        const y = b.y + (Math.sin(t * 1.2 + b.s) > 0.2 ? 1 : 0);
        b.pantul(ctx, x, y, t, (c) => {
          layar(c, b.s + 1, b.s, b.warna, w, t + b.s);
        });
        if (nyala) pendar(ctx, x + b.s + 1, y - 4, 8, HANGAT, 0.6);
      }
      for (const [i, b] of tambat.entries()) {
        const y = b.y + (Math.sin(t * 1.5 + i * 2) > 0 ? 1 : 0);
        pantulMotor(ctx, b.x, y, t, (c) => {
          kotak(c, 2, 8, 18, 3, w(b.c));
          kotak(c, 1, 7, 20, 1, w('#fff4e0'));
          kotak(c, 3, 11, 16, 1, w(campur(b.c, '#201428', 0.4)));
          kotak(c, 7, 4, 6, 3, w('#fff4e0'));
          kotak(c, 8, 5, 4, 1, nyala ? HANGAT : w('#4a5a78'));
        });
      }
      // Perahu motor dan buih
      const x = motor(t);
      const lonjak = Math.sin(t * 7) > 0 ? 1 : 0;
      for (let i = 0; i < 34; i++) {
        if ((i + Math.floor(t * 14)) % 3 === 0) continue;
        ctx.save();
        ctx.globalAlpha = 0.85 * (1 - i / 34);
        kotak(ctx, x - i * 2 + 4, 150 + Math.round(i / 9), 2, 1, w('#ffffff'));
        kotak(ctx, x - i * 2 + 4, 151 + Math.round(i / 5), 2, 1, w('#c9f0f4'));
        ctx.restore();
      }
      pantulMotor(ctx, x, 151 - lonjak, t, (c) => {
        kotak(c, 2, 7, 22, 3, w('#c8453d'));
        kotak(c, 24, 7, 3, 2, w('#c8453d'));
        kotak(c, 2, 6, 25, 1, w('#fff4e0'));
        kotak(c, 4, 10, 20, 2, w('#7a2a34'));
        kotak(c, 14, 3, 1, 3, w('#a9d6e4'));
        kotak(c, 15, 4, 2, 2, w('#a9d6e4'));
        kotak(c, 10, 1, 3, 2, w('#e6b48f'));
        kotak(c, 10, 0, 3, 1, w('#5a3226'));
        kotak(c, 10, 3, 3, 3, w('#f0c25a'));
      });
      if (nyala) pendar(ctx, x + 24, 145, 13, '#FFF0C0', 0.6);
    },
  };
}

function penghuniVenesia(acak: Acak): Lapisan {
  const pantul = buatPemantul(62, 34);
  const gondola = [
    { y: 157, arah: -1, x: lintasan(acak, -70, 490, -5.5, 0.36), topi: '#c8453d', kain: '#b43a44' },
    { y: 168, arah: 1, x: lintasan(acak, -70, 490, 7, 0.28), topi: '#3f6f9c', kain: '#2f6f8c' },
  ];
  const merpati = Array.from({ length: 5 }, (_, i) => ({
    x: 398 + i * 7 + rentang(acak, -2, 2),
    fase: rentang(acak, 0, 6),
  }));

  function badan(
    ctx: Ctx,
    arah: number,
    t: number,
    kain: string,
    pita: string,
    w: Warna,
    nyala: boolean,
  ) {
    const u = (i: number, l = 1) => (arah === 1 ? 2 + i : 59 - i - l + 1);
    for (let i = 0; i < 58; i++) {
      const f = i / 57;
      const naik = Math.round(9 * Math.max(0, (Math.abs(f - 0.5) - 0.27) / 0.23) ** 2);
      kotak(ctx, u(i), 29 - naik, 1, f < 0.04 || f > 0.96 ? 2 : 4, w('#1d1724'));
      kotak(ctx, u(i), 29 - naik, 1, 1, w('#5a4c70'));
      if (i > 12 && i < 46 && i % 4 === 0) kotak(ctx, u(i), 31, 1, 1, w('#c99a4a'));
    }
    kotak(ctx, u(56, 2), 15, 2, 6, w('#e2e6ee'));
    for (const j of [16, 18, 20]) kotak(ctx, u(57, 3), j, 3, 1, w('#e2e6ee'));
    kotak(ctx, u(23, 15), 25, 15, 4, w(kain));
    kotak(ctx, u(23, 15), 25, 15, 1, w(campur(kain, '#FFFFFF', 0.35)));
    // Penumpang
    for (const [i, rambut, baju] of [
      [27, '#6a3a30', '#e8b65a'],
      [32, '#2a1d28', '#6f9cc4'],
    ] as const) {
      kotak(ctx, u(i, 4), 18, 4, 3, w(rambut));
      kotak(ctx, u(i + 1, 3), 20, 3, 2, w('#e6b48f'));
      kotak(ctx, u(i, 4), 22, 4, 4, w(baju));
    }
    // Pendayung: badan condong mengikuti ayunan dayung
    const ayun = Math.sin(t * 1.8);
    const b = Math.round(ayun * 1.4);
    kotak(ctx, u(7 + b, 7), 5, 7, 1, w('#f0d79a'));
    kotak(ctx, u(8 + b, 5), 3, 5, 2, w('#f7e4b4'));
    kotak(ctx, u(8 + b, 5), 4, 5, 1, w(pita));
    kotak(ctx, u(9 + b, 3), 6, 3, 3, w('#e6b48f'));
    for (let j = 0; j < 8; j++)
      kotak(
        ctx,
        u(8 + (j < 4 ? b : Math.round(b / 2)), 5),
        9 + j,
        5,
        1,
        w(j % 2 ? pita : '#f7f0e2'),
      );
    kotak(ctx, u(9, 4), 17, 4, 5, w('#2b2838'));
    kotak(ctx, u(8, 2), 21, 2, 4, w('#2b2838'));
    kotak(ctx, u(12, 2), 21, 2, 4, w('#2b2838'));
    kotak(ctx, u(12 + b, 4), 11, 4, 2, w('#e6b48f'));
    garisPiksel(ctx, u(16 + b), 10, u(24 + b * 3), 33, w('#a8744f'));
    if (nyala) {
      kotak(ctx, u(48), 14, 1, 8, w('#3a3040'));
      kotak(ctx, u(47, 3), 12, 3, 3, '#FFD98A');
    }
  }

  return {
    gambar(ctx, { k, t }, w) {
      const nyala = lampuMejaMenyala(k);
      for (const [i, g] of gondola.entries()) {
        const x = g.x(t);
        const y = g.y + (Math.sin(t * 1.4 + i * 2) > 0.2 ? 1 : 0);
        pantul(ctx, x, y, t + i, (c) => badan(c, g.arah, t + i * 1.7, g.kain, g.topi, w, nyala));
        riakAir(ctx, x + (g.arah === 1 ? 6 : 56), y, 26, t + i, w('#c9f0e2'));
        if (nyala)
          pendar(ctx, x + (g.arah === 1 ? 50 : 12), y - 21, 17, HANGAT, 0.6 * kedipLampu(t, i));
      }
      if (basah(k) || k.fase === 'malam') return;
      // Merpati di langkan
      merpati.forEach((m, i) => {
        const siklus = (t + m.fase * 3) % 9;
        const terbang = siklus > 7.4;
        const f = terbang ? (siklus - 7.4) / 1.6 : 0;
        const x = Math.round(m.x + Math.sin(f * Math.PI * 2) * 18);
        const y = Math.round(168 - Math.sin(f * Math.PI) * 26);
        const patuk = !terbang && Math.sin(t * 5 + m.fase) > 0.6 ? 1 : 0;
        kotak(ctx, x, y, 5, 3, w(i % 2 ? '#8f95b0' : '#c9ccd8'));
        kotak(ctx, x + 4, y - 2 + patuk * 2, 2, 2, w('#5a6a8c'));
        kotak(ctx, x + 6, y - 1 + patuk * 2, 1, 1, w('#e8a05a'));
        if (terbang) kotak(ctx, x, y + (Math.sin(t * 24) > 0 ? -3 : 3), 4, 3, w('#e2e4ee'));
        else kotak(ctx, x + 2, y + 3, 1, 1, w('#d2705a'));
      });
    },
  };
}

const PEMBUAT: Record<IdPemandangan, (acak: Acak) => Lapisan> = {
  fuji: penghuniFuji,
  kyoto: penghuniKyoto,
  amalfi: penghuniAmalfi,
  venesia: penghuniVenesia,
};

/** Perahu, orang, burung, dan kembang api yang bergerak di dalam pemandangan. */
export function buatPenghuni(id: IdPemandangan, seed: number, penutup: HTMLCanvasElement) {
  const { lebar, tinggi } = MANIFEST.stage;
  const [kanvas, ctxDalam] = buatKanvas(lebar, tinggi);
  const isi = PEMBUAT[id](buatAcak(seed + 41));
  const cache = new Map<string, string>();
  return {
    perbarui(c: Konteks) {
      isi.perbarui?.(c);
    },
    gambar(ctx: Ctx, c: Konteks) {
      ctxDalam.clearRect(0, 0, lebar, tinggi);
      isi.gambar(ctxDalam, c, pewarna(c.k, cache));
      ctxDalam.globalCompositeOperation = 'destination-out';
      ctxDalam.drawImage(penutup, 0, 0);
      ctxDalam.globalCompositeOperation = 'source-over';
      ctx.drawImage(kanvas, 0, 0);
    },
  };
}
