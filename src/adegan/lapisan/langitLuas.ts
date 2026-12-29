import type { FaseWaktu, KategoriCuaca, KeadaanAdegan } from '@/tipe';
import { buatAcak, bulat, rentang, type Acak } from '../acak';
import { buatKanvas, cakram, campur, gelapkan, hexKeRgb, kotak, type Ctx } from '../gambar';
import type { KonfigLatar } from '../latar/daftar';
import type { Konteks } from './konteks';
import { pendar } from './pendar';
import { WARNA_LANGIT } from './langit';

type Empat = [string, string, string, string];

/** Gradasi langit cerah; sama dengan LANGIT di skrip/latar/pustaka.mjs. */
const LANGIT_CERAH: Record<FaseWaktu, Empat> = {
  pagi: ['#7FA9D6', '#B9C6E4', '#F0CDD0', '#FBDCB8'],
  siang: ['#2F7FD0', '#58A5E2', '#92CBEF', '#CDEBF5'],
  sore: ['#4B3B7D', '#A24F86', '#EC7A69', '#FBB869'],
  malam: ['#0C1030', '#16204D', '#263869', '#41558A'],
};

/** Warna awan dari bayangan ke sorot. */
const WARNA_AWAN: Record<FaseWaktu, Empat> = {
  pagi: ['#B9A9CC', '#DDBFCB', '#F8DDD0', '#FFF4E4'],
  siang: ['#8FB8DC', '#BCD9EE', '#E6F3FA', '#FFFFFF'],
  sore: ['#8A4A7E', '#C9607A', '#F58F72', '#FFD08F'],
  malam: ['#1B2852', '#283A6C', '#3A5088', '#5A74AC'],
};

const PITA = 14;

function gradasi(fase: FaseWaktu, kategori: KategoriCuaca): Empat {
  if (kategori === 'cerah') return LANGIT_CERAH[fase];
  const [a, b, c] = WARNA_LANGIT[fase][kategori];
  return [a, campur(a, b, 0.7), campur(b, c, 0.4), c];
}

function warnaPada(c: Empat, t: number): string {
  const p = Math.min(2.999, Math.max(0, t * 3));
  const i = Math.floor(p);
  return campur(c[i], c[i + 1], p - i);
}

interface Awan {
  x: number;
  y: number;
  lebar: number;
  tinggi: number;
  kecepatan: number;
  nada: Uint8Array;
}

function buatAwan(acak: Acak, konfig: KonfigLatar, i: number): Awan {
  const dekat = i % 3 === 0;
  const lebar = dekat ? bulat(acak, 84, 130) : bulat(acak, 36, 70);
  const tinggi = Math.round(lebar * rentang(acak, 0.26, 0.36));
  const nada = new Uint8Array(lebar * tinggi);
  const bola = Array.from({ length: Math.round(lebar / 6) }, () => {
    const f = acak();
    const puncak = Math.sin(f * Math.PI) ** 0.8;
    const r = tinggi * (0.14 + 0.24 * puncak * acak() + 0.06);
    return {
      r,
      x: r * 1.2 + f * (lebar - r * 2.4),
      y: tinggi - r * 0.7 - puncak * acak() * tinggi * 0.52,
    };
  }).sort((a, b) => a.y - b.y);
  for (const b of bola)
    for (let y = Math.max(0, Math.floor(b.y - b.r)); y < tinggi; y++)
      for (let x = Math.max(0, Math.floor(b.x - b.r)); x < Math.min(lebar, b.x + b.r + 1); x++) {
        const dx = (x - b.x) / b.r;
        const dy = (y - b.y) / b.r;
        if (dx * dx + dy * dy > 1) continue;
        const dasar = y / tinggi;
        const terang = 0.62 - dx * 0.28 - dy * 0.5 - dasar * 0.42 + ((x + y) % 2 ? 0.05 : -0.05);
        nada[y * lebar + x] = terang > 0.62 ? 4 : terang > 0.34 ? 3 : terang > 0.08 ? 2 : 1;
      }
  return {
    x: rentang(acak, -40, 470),
    y: dekat
      ? rentang(acak, konfig.horison * 0.42, konfig.horison * 0.62)
      : rentang(acak, 14, konfig.horison * 0.5),
    lebar,
    tinggi,
    kecepatan: dekat ? rentang(acak, 1.2, 2) : rentang(acak, 2, 3.4),
    nada,
  };
}

function lukisAwan(a: Awan, warna: Empat): HTMLCanvasElement {
  const [kanvas, ctx] = buatKanvas(a.lebar, a.tinggi);
  const data = ctx.createImageData(a.lebar, a.tinggi);
  const rgb = warna.map(hexKeRgb);
  a.nada.forEach((n, i) => {
    if (n === 0) return;
    data.data.set([...rgb[n - 1], 255], i * 4);
  });
  ctx.putImageData(data, 0, 0);
  return kanvas;
}

function warnaAwan(k: KeadaanAdegan): Empat {
  const dasar = WARNA_AWAN[k.fase];
  if (k.kategori === 'cerah') return dasar;
  const langit = WARNA_LANGIT[k.fase][k.kategori];
  const redup = k.kategori === 'badai' ? 0.6 : k.kategori === 'hujan' ? 0.78 : 0.95;
  return dasar.map((w, i) => gelapkan(campur(w, langit[i > 1 ? 2 : 1], 0.6), redup)) as Empat;
}

function jumlahAwan(k: KeadaanAdegan): number {
  if (k.kategori === 'cerah') return k.fase === 'malam' ? 3 : 5;
  if (k.kategori === 'berawan') return k.intensitas === 'ringan' ? 7 : 10;
  return 14;
}

export function buatLangitLuas(konfig: KonfigLatar) {
  const { bukaan, horison } = konfig;
  const cacheLangit = new Map<string, HTMLCanvasElement>();
  const cacheAwan = new Map<string, HTMLCanvasElement[]>();
  const acakAwan = buatAcak(2026);
  const awan = Array.from({ length: 14 }, (_, i) => buatAwan(acakAwan, konfig, i));
  const acakBintang = buatAcak(7);
  const bintang = Array.from({ length: 110 }, () => ({
    x: bulat(acakBintang, 2, bukaan.w - 3),
    y: Math.round(10 + acakBintang() ** 1.4 * (horison - 24)),
    fase: rentang(acakBintang, 0, Math.PI * 2),
    kecepatan: rentang(acakBintang, 1, 3),
  }));

  function langit(k: KeadaanAdegan): HTMLCanvasElement {
    const kunci = `${k.fase}:${k.kategori}`;
    const ada = cacheLangit.get(kunci);
    if (ada) return ada;
    const [kanvas, ctx] = buatKanvas(bukaan.w, bukaan.h);
    const c = gradasi(k.fase, k.kategori);
    for (let y = 0; y < bukaan.h; y++) {
      const p = Math.min(PITA - 0.001, (y / horison) * PITA);
      const i = Math.floor(p);
      const warna = warnaPada(c, (i + 0.5) / PITA);
      kotak(ctx, 0, y, bukaan.w, 1, warna);
      if (p - i > 0.72 && i < PITA - 1) {
        ctx.fillStyle = warnaPada(c, (i + 1.5) / PITA);
        for (let x = y % 2; x < bukaan.w; x += 2) ctx.fillRect(x, y, 1, 1);
      }
    }
    cacheLangit.set(kunci, kanvas);
    return kanvas;
  }

  /** Bintang jatuh singkat kira-kira tiap 11 detik; null bila sedang tidak ada. */
  function kemajuanMeteor(t: number): number | null {
    const f = ((t % 11) - 8) / 0.8;
    return t < 11 || f < 0 || f > 1 ? null : f;
  }

  function gambarMeteor(ctx: Ctx, t: number) {
    const f = kemajuanMeteor(t);
    if (f === null) return;
    const ke = Math.floor(t / 11);
    const x0 = bukaan.w * (0.2 + 0.6 * ((ke * 0.618) % 1));
    const y0 = 16 + 26 * ((ke * 0.381) % 1);
    ctx.save();
    for (let i = 0; i < 16; i++) {
      ctx.globalAlpha = (1 - i / 16) * Math.sin(f * Math.PI);
      kotak(ctx, x0 - f * 70 + i * 1.6, y0 + f * 30 - i * 0.7, i < 3 ? 2 : 1, 1, '#FFFFFF');
    }
    ctx.restore();
  }

  return {
    adaMeteor: ({ k, t }: Konteks) =>
      k.fase === 'malam' && k.kategori === 'cerah' && !k.kabut && kemajuanMeteor(t) !== null,

    perbarui({ dt, gerak }: Konteks) {
      if (!gerak) return;
      for (const a of awan) {
        a.x += a.kecepatan * dt;
        if (a.x > bukaan.x + bukaan.w) a.x = bukaan.x - a.lebar;
      }
    },

    gambarLangit(ctx: Ctx, k: KeadaanAdegan) {
      ctx.drawImage(langit(k), bukaan.x, bukaan.y);
    },

    gambarBenda(ctx: Ctx, { k, t }: Konteks) {
      if (k.kabut) return;
      if (k.fase !== 'malam') {
        if (k.kategori !== 'cerah') return;
        const [x, y] = konfig.matahari[k.fase];
        const warna = k.fase === 'siang' ? '#FFF6CF' : k.fase === 'pagi' ? '#FFF0C2' : '#FFE08A';
        pendar(ctx, x, y, 62, warna, 0.55);
        pendar(ctx, x, y, 26, warna, 0.6);
        cakram(ctx, x, y, k.fase === 'siang' ? 9 : 12, warna);
        return;
      }
      if (k.kategori !== 'cerah' && k.kategori !== 'berawan') return;
      const jumlah = k.kategori === 'cerah' ? bintang.length : 24;
      ctx.save();
      for (let i = 0; i < jumlah; i++) {
        const b = bintang[i];
        ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * b.kecepatan + b.fase));
        kotak(ctx, b.x, b.y, 1, 1, '#F0E6CF');
        if (i % 11 === 0) {
          ctx.globalAlpha *= 0.5;
          kotak(ctx, b.x - 1, b.y, 3, 1, '#F0E6CF');
          kotak(ctx, b.x, b.y - 1, 1, 3, '#F0E6CF');
        }
      }
      const [x, y] = konfig.bulan;
      ctx.restore();
      gambarMeteor(ctx, t);
      pendar(ctx, x, y, 46, '#BFD0FF', 0.5);
      cakram(ctx, x, y, 9, '#F4EFD8');
      cakram(ctx, x - 3, y - 2, 2, '#D8D0BC');
      cakram(ctx, x + 3, y + 3, 1, '#D8D0BC');
      kotak(ctx, x + 3, y - 4, 2, 2, '#D8D0BC');
      kotak(ctx, x - 4, y + 4, 2, 1, '#D8D0BC');
    },

    gambarAwan(ctx: Ctx, { k }: Konteks) {
      const kunci = `${k.fase}:${k.kategori}`;
      let gambar = cacheAwan.get(kunci);
      if (!gambar) {
        const warna = warnaAwan(k);
        gambar = awan.map((a) => lukisAwan(a, warna));
        cacheAwan.set(kunci, gambar);
      }
      const jumlah = jumlahAwan(k);
      for (let i = 0; i < jumlah; i++)
        ctx.drawImage(gambar[i], Math.round(awan[i].x), Math.round(awan[i].y));
    },
  };
}
