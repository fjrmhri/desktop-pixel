import { Papan, type SpriteGrid } from './format';

export const JUMLAH_VARIAN_PEJALAN = 5;
export type VarianPejalan = 0 | 1 | 2 | 3 | 4;

export interface WarnaPejalan {
  dasar: string;
  bayang: string;
  tepi: string;
  aksen: string;
}

const LEBAR = 18;
const TINGGI = 44;

function garis(p: Papan, x0: number, y0: number, x1: number, y1: number, c: string, tebal = 2) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    p.kotak(x, y, tebal, 1, c);
  }
}

interface Rangka {
  bob: number;
  kakiDekat: number;
  kakiJauh: number;
  angkatJauh: number;
  tanganDekat: number;
  tanganJauh: number;
}

function rangka(f: number): Rangka {
  switch (f % 4) {
    case 0:
      return { bob: 0, kakiDekat: 3, kakiJauh: -3, angkatJauh: 0, tanganDekat: -3, tanganJauh: 2 };
    case 1:
      return { bob: -1, kakiDekat: 0, kakiJauh: -1, angkatJauh: 1, tanganDekat: 0, tanganJauh: 0 };
    case 2:
      return { bob: 0, kakiDekat: -3, kakiJauh: 3, angkatJauh: 0, tanganDekat: 3, tanganJauh: -2 };
    default:
      return { bob: -1, kakiDekat: -1, kakiJauh: 0, angkatJauh: 0, tanganDekat: 0, tanganJauh: 0 };
  }
}

function kaki(p: Papan, r: Rangka, pinggulY: number, tebal: number, sepatu = true) {
  const py = pinggulY + r.bob;
  const dasarJauh = TINGGI - 1 - r.angkatJauh;
  garis(p, 8, py, 8 + r.kakiJauh, dasarJauh - 1, 'b', tebal);
  garis(p, 9, py, 9 + r.kakiDekat, TINGGI - 2, 'a', tebal);
  if (sepatu) {
    p.kotak(8 + r.kakiJauh, dasarJauh, tebal + 1, 1, 'b');
    p.kotak(9 + r.kakiDekat, TINGGI - 1, tebal + 1, 1, 'a');
  }
}

function lengan(p: Papan, r: Rangka, bahuY: number, tanganY: number, jauh: boolean) {
  const by = bahuY + r.bob;
  const ty = tanganY + r.bob;
  if (jauh) {
    garis(p, 7, by, 7 + r.tanganJauh, ty, 'b');
    p.kotak(7 + r.tanganJauh, ty + 1, 2, 2, 'b');
  } else {
    garis(p, 9, by + 1, 9 + r.tanganDekat, ty + 1, 'b', 1);
    garis(p, 10, by, 10 + r.tanganDekat, ty, 'a');
    p.kotak(10 + r.tanganDekat, ty + 1, 2, 2, 'a');
    p.titik(9 + r.tanganDekat, ty + 2, 'b');
  }
}

function kepala(p: Papan, bob: number) {
  p.elips(9.5, 5.5 + bob, 3.2, 3.6, 'a');
  p.kotak(8, 8 + bob, 3, 3, 'a');
}

function badan(
  p: Papan,
  bob: number,
  atas: number,
  bawah: number,
  lebarAtas: number,
  lebarBawah: number,
) {
  for (let y = atas; y < bawah; y++) {
    const t = (y - atas) / Math.max(1, bawah - atas - 1);
    const w = Math.round(lebarAtas + (lebarBawah - lebarAtas) * t) - (y === atas ? 2 : 0);
    p.kotak(Math.round(9.5 - w / 2), y + bob, w, 1, 'a');
  }
}

function tepi(p: Papan, sampaiY: number) {
  for (let y = 0; y < sampaiY; y++) {
    for (let x = LEBAR - 1; x >= 0; x--) {
      const c = p.ambil(x, y);
      if (c === '.') continue;
      if (c === 'a') p.titik(x, y, 'c');
      break;
    }
  }
  for (let x = 0; x < LEBAR; x++) {
    for (let y = 0; y < 12; y++) {
      const c = p.ambil(x, y);
      if (c === '.') continue;
      if (c === 'a') p.titik(x, y, 'c');
      break;
    }
  }
}

function mantelBertopi(f: number): string[] {
  const p = new Papan(LEBAR, TINGGI);
  const r = rangka(f);
  kaki(p, r, 30, 2);
  lengan(p, r, 12, 25, true);
  kepala(p, r.bob + 1);
  badan(p, r.bob, 11, 35, 8, 11);
  p.kotak(5, 1 + r.bob, 9, 3, 'a');
  p.kotak(3, 4 + r.bob, 13, 1, 'a');
  p.kotak(5, 3 + r.bob, 9, 1, 'k');
  p.kotak(7, 10 + r.bob, 6, 2, 'k');
  garis(p, 11, 13 + r.bob, 11, 34 + r.bob, 'b', 1);
  lengan(p, r, 12, 26, false);
  tepi(p, 35);
  return p.baris();
}

function pekerjaBertas(f: number): string[] {
  const p = new Papan(LEBAR, TINGGI);
  const r = rangka(f);
  kaki(p, r, 27, 2);
  lengan(p, r, 12, 24, true);
  kepala(p, r.bob);
  p.kotak(6, 1 + r.bob, 7, 2, 'a');
  badan(p, r.bob, 10, 28, 9, 8);
  p.kotak(6, 27 + r.bob, 8, 1, 'b');
  p.kotak(9, 10 + r.bob, 2, 4, 'k');
  lengan(p, r, 12, 24, false);
  const tx = 10 + r.tanganDekat;
  const ty = 27 + r.bob;
  p.kotak(tx - 1, ty, 1, 1, 'b');
  p.kotak(tx + 1, ty, 1, 1, 'b');
  p.kotak(tx - 2, ty + 1, 6, 5, 'k');
  p.kotak(tx - 2, ty + 1, 6, 1, 'c');
  tepi(p, 28);
  return p.baris();
}

function berRansel(f: number): string[] {
  const p = new Papan(LEBAR, TINGGI);
  const r = rangka(f);
  kaki(p, r, 28, 2);
  lengan(p, r, 12, 24, true);
  kepala(p, r.bob + 1);
  p.elips(8, 6 + r.bob, 4.2, 4.6, 'a');
  badan(p, r.bob, 11, 29, 9, 9);
  p.kotak(2, 12 + r.bob, 4, 12, 'b');
  p.kotak(2, 12 + r.bob, 4, 1, 'k');
  p.kotak(3, 17 + r.bob, 2, 1, 'k');
  garis(p, 6, 12 + r.bob, 11, 20 + r.bob, 'k', 1);
  p.kotak(6, 28 + r.bob, 8, 1, 'b');
  lengan(p, r, 12, 24, false);
  tepi(p, 29);
  return p.baris();
}

function bergaun(f: number): string[] {
  const p = new Papan(LEBAR, TINGGI);
  const r = rangka(f);
  kaki(p, r, 32, 1);
  lengan(p, r, 12, 24, true);
  kepala(p, r.bob);
  p.kotak(5, 3 + r.bob, 3, 13, 'a');
  p.kotak(6, 1 + r.bob, 6, 2, 'a');
  badan(p, r.bob, 10, 21, 7, 6);
  badan(p, r.bob, 21, 34, 7, 13);
  p.kotak(6, 21 + r.bob, 8, 1, 'k');
  garis(p, 12, 11 + r.bob, 6, 25 + r.bob, 'k', 1);
  p.kotak(4, 25 + r.bob, 4, 4, 'k');
  lengan(p, r, 12, 24, false);
  tepi(p, 34);
  return p.baris();
}

function bersyal(f: number): string[] {
  const p = new Papan(LEBAR, TINGGI);
  const r = rangka(f);
  kaki(p, r, 27, 2);
  lengan(p, r, 12, 24, true);
  kepala(p, r.bob + 1);
  p.elips(9.5, 4 + r.bob, 4, 3.4, 'a');
  p.kotak(6, 5 + r.bob, 8, 1, 'b');
  p.kotak(9, 0 + r.bob, 2, 1, 'k');
  badan(p, r.bob, 11, 28, 11, 10);
  for (const y of [16, 21]) p.kotak(5, y + r.bob, 10, 1, 'b');
  p.kotak(6, 10 + r.bob, 8, 2, 'k');
  garis(p, 6, 12 + r.bob, 3 - (f % 2), 17 + r.bob, 'k', 2);
  lengan(p, r, 12, 24, false);
  tepi(p, 28);
  return p.baris();
}

const PEMBUAT = [mantelBertopi, pekerjaBertas, berRansel, bergaun, bersyal];

export function buatSpritePejalanKaki(varian: VarianPejalan, w: WarnaPejalan): SpriteGrid {
  return {
    lebar: LEBAR,
    tinggi: TINGGI,
    palet: { a: w.dasar, b: w.bayang, c: w.tepi, k: w.aksen },
    animasi: { jalan: { fps: 6, frame: [0, 1, 2, 3].map(PEMBUAT[varian]) } },
  };
}

export const LEBAR_PAYUNG = 22;
export const TINGGI_PAYUNG = 9;

export function buatSpritePayung(warna: string, bayang: string, sorot: string): SpriteGrid {
  const p = new Papan(LEBAR_PAYUNG, TINGGI_PAYUNG);
  const cx = 11;
  p.elips(cx, 8.5, 11, 7.5, 'u');
  for (let x = 0; x < LEBAR_PAYUNG; x++) p.titik(x, 8, '.');
  const rusuk = [0, 5, 11, 16, 21];
  for (let y = 1; y < 8; y++) {
    for (let x = 0; x < LEBAR_PAYUNG; x++) {
      if (p.ambil(x, y) === '.') continue;
      const sudut = Math.atan2(y - 0.5, x - cx);
      const panel = Math.floor(((Math.PI - sudut) / Math.PI) * 4);
      if (panel % 2 === 1) p.titik(x, y, 'v');
    }
  }
  for (let x = 0; x < LEBAR_PAYUNG; x++) {
    if (!rusuk.includes(x)) p.titik(x, 7, '.');
    else p.titik(x, 7, 'v');
  }
  for (let x = 0; x < LEBAR_PAYUNG; x++) {
    for (let y = 0; y < TINGGI_PAYUNG; y++) {
      if (p.ambil(x, y) === '.') continue;
      if (x > 2 && x < cx + 1) p.titik(x, y, 's');
      break;
    }
  }
  p.titik(cx, 0, 'v');
  return {
    lebar: LEBAR_PAYUNG,
    tinggi: TINGGI_PAYUNG,
    palet: { u: warna, v: bayang, s: sorot },
    animasi: { diam: { fps: 1, frame: [p.baris()] } },
  };
}
