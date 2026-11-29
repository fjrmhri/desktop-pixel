import { buatAcak, bulat } from '../acak';
import { buatKanvas, cakram, elips, garisPiksel, kotak, titik, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { PALET } from '../palet';

function dinding(ctx: Ctx) {
  const acak = buatAcak(1337);
  const { lantaiY } = MANIFEST;
  kotak(ctx, 0, 0, MANIFEST.stage.lebar, lantaiY, PALET.malam2);
  const baris = Math.ceil(lantaiY / 6);
  for (let r = 0; r < baris; r++) {
    const y = r * 6;
    const geser = (r % 2) * 7;
    for (let x = -14 + geser; x < MANIFEST.stage.lebar; x += 14) {
      const p = acak();
      let muka: string = p < 0.5 ? PALET.dinding : PALET.dindingUngu;
      if (acak() < 0.08) muka = acak() < 0.5 ? PALET.bata : PALET.bataTerang;
      kotak(ctx, x + 1, y + 1, 13, 5, muka);
      const terang = muka === PALET.dinding ? PALET.dindingUngu : PALET.bata;
      for (let i = 0; i < 13; i += 2) titik(ctx, x + 1 + i, y + 1, terang);
    }
  }
  for (const sx of [118, 352]) {
    kotak(ctx, sx, 176, 10, 14, PALET.bata);
    kotak(ctx, sx, 176, 10, 1, PALET.bataTerang);
    kotak(ctx, sx + 2, 179, 2, 3, PALET.hitam);
    kotak(ctx, sx + 6, 179, 2, 3, PALET.hitam);
    kotak(ctx, sx + 2, 184, 2, 3, PALET.hitam);
    kotak(ctx, sx + 6, 184, 2, 3, PALET.hitam);
  }
}

function lantai(ctx: Ctx) {
  const acak = buatAcak(77);
  const { lantaiY, stage } = MANIFEST;
  const tinggi = stage.tinggi - lantaiY;
  for (let k = 0; k * 7 < tinggi; k++) {
    const y = lantaiY + k * 7;
    kotak(ctx, 0, y, stage.lebar, 7, k % 2 === 0 ? PALET.coklatTua : PALET.coklat);
    kotak(ctx, 0, y + 6, stage.lebar, 1, PALET.bata);
    for (let x = bulat(acak, 0, 40); x < stage.lebar; x += bulat(acak, 40, 90)) {
      kotak(ctx, x, y, 1, 6, PALET.bata);
    }
  }
  kotak(ctx, 0, lantaiY - 1, stage.lebar, 2, PALET.hitam);
}

function rakBuku(ctx: Ctx) {
  const { x, y, w, h } = MANIFEST.rakBuku;
  const acak = buatAcak(404);
  const warna = [PALET.merah, PALET.biru3, PALET.daun1, PALET.emas, PALET.marun, PALET.teal3];
  kotak(ctx, x, y, w, h, PALET.coklatTua);
  kotak(ctx, x, y, w, 1, PALET.coklat);
  kotak(ctx, x, y, 1, h, PALET.coklat);
  const rak = 4;
  const tinggiRak = Math.floor((h - 4) / rak);
  for (let i = 0; i < rak; i++) {
    const atas = y + 2 + i * tinggiRak;
    kotak(ctx, x + 2, atas, w - 4, tinggiRak - 3, PALET.hitam);
    let bx = x + 3;
    while (bx < x + w - 5) {
      const lebar = bulat(acak, 2, 4);
      const tinggi = bulat(acak, 10, 14);
      const c = warna[bulat(acak, 0, warna.length - 1)];
      if (bx + lebar > x + w - 4) break;
      kotak(ctx, bx, atas + tinggiRak - 3 - tinggi, lebar, tinggi, c);
      kotak(ctx, bx, atas + tinggiRak - 3 - tinggi, 1, tinggi, PALET.hitam);
      bx += lebar + (acak() < 0.15 ? 2 : 0);
    }
    kotak(ctx, x + 2, atas + tinggiRak - 3, w - 4, 3, PALET.coklatTua);
    kotak(ctx, x + 2, atas + tinggiRak - 3, w - 4, 1, PALET.coklat);
  }
}

function meja(ctx: Ctx) {
  const { x, y, w, tebalAtas, bawahY } = MANIFEST.meja;
  kotak(ctx, x + 4, y + tebalAtas, 4, bawahY - y - tebalAtas, PALET.bata);
  kotak(ctx, x + w - 8, y + tebalAtas, 4, bawahY - y - tebalAtas, PALET.bata);
  kotak(ctx, x, y + tebalAtas, w, 14, PALET.coklatTua);
  kotak(ctx, x, y + tebalAtas, w, 1, PALET.hitam);
  kotak(ctx, x + w - 52, y + tebalAtas + 2, 44, 10, PALET.coklat);
  kotak(ctx, x + w - 52, y + tebalAtas + 2, 44, 1, PALET.hitam);
  kotak(ctx, x + w - 33, y + tebalAtas + 6, 6, 2, PALET.emas);
  kotak(ctx, x, y, w, tebalAtas, PALET.coklat);
  kotak(ctx, x, y, w, 1, PALET.kulit);
  kotak(ctx, x, y + tebalAtas - 1, w, 1, PALET.coklatTua);
}

function laptop(ctx: Ctx) {
  const { layar, alasY } = MANIFEST.laptop;
  kotak(ctx, layar.x - 2, layar.y - 1, layar.w + 4, layar.h + 2, PALET.biruTua1);
  kotak(ctx, layar.x - 2, layar.y - 1, layar.w + 4, 1, PALET.biru3);
  kotak(ctx, layar.x - 6, alasY, layar.w + 12, 3, PALET.abu);
  kotak(ctx, layar.x - 6, alasY, layar.w + 12, 1, PALET.abuHangat);
}

function lampuMeja(ctx: Ctx) {
  const { x, y, w } = MANIFEST.lampuMeja;
  kotak(ctx, x + 1, y, w - 2, 2, PALET.emas);
  kotak(ctx, x, y + 2, w, 3, PALET.emas);
  kotak(ctx, x - 1, y + 5, w + 2, 1, PALET.jingga);
  kotak(ctx, x + 1, y + 2, w - 2, 1, PALET.cahaya);
  kotak(ctx, x + Math.floor(w / 2) - 1, y + 6, 2, 12, PALET.abuUngu);
  kotak(ctx, x + 1, y + 18, w - 2, 3, PALET.abuUngu);
  kotak(ctx, x + 1, y + 18, w - 2, 1, PALET.abu);
}

function tanaman(ctx: Ctx) {
  const { x, y, w, h } = MANIFEST.tanaman;
  const potY = y + h - 9;
  kotak(ctx, x + 2, potY, w - 4, 9, PALET.bataMerah);
  kotak(ctx, x + 1, potY, w - 2, 2, PALET.jingga);
  kotak(ctx, x + 2, potY + 2, 1, 7, PALET.kulit);
  cakram(ctx, x + 4, y + 8, 4, PALET.daun1);
  cakram(ctx, x + w - 4, y + 7, 4, PALET.daun1);
  cakram(ctx, x + w / 2, y + 4, 4, PALET.daun1);
  for (const [dx, dy] of [
    [3, 6],
    [8, 3],
    [10, 8],
    [6, 9],
  ])
    kotak(ctx, x + dx, y + dy, 2, 1, PALET.daun2);
  kotak(ctx, x + w / 2, y + 12, 1, potY - y - 12, PALET.daun1);
}

function mug(ctx: Ctx) {
  const { x, y, w, h } = MANIFEST.mug;
  kotak(ctx, x, y + 1, w - 2, h - 1, PALET.cahaya);
  kotak(ctx, x, y + 3, w - 2, 2, PALET.merah);
  kotak(ctx, x + w - 2, y + 2, 2, 1, PALET.cahaya);
  kotak(ctx, x + w - 1, y + 3, 1, 3, PALET.cahaya);
  kotak(ctx, x + w - 2, y + 6, 1, 1, PALET.cahaya);
  kotak(ctx, x, y + h - 1, w - 2, 1, PALET.pasir);
}

function poster(ctx: Ctx) {
  const { x, y, w, h } = MANIFEST.poster;
  kotak(ctx, x, y, w, h, PALET.bataTerang);
  kotak(ctx, x, y, w, 1, PALET.bata);
  kotak(ctx, x, y + h - 1, w, 1, PALET.bata);
  kotak(ctx, x, y, 1, h, PALET.bata);
  kotak(ctx, x + w - 1, y, 1, h, PALET.bata);
  const cx = x + w / 2;
  const cy = y + 14;
  cakram(ctx, cx, cy, 8, PALET.cahaya);
  cakram(ctx, cx, cy, 6, PALET.bataTerang);
  for (let i = 0; i < 5; i++) kotak(ctx, cx - i, cy - 3 + i, 1 + i * 2, 1, PALET.cahaya);
  kotak(ctx, x + 5, y + 26, w - 10, 1, PALET.cahaya);
  kotak(ctx, x + 8, y + 29, w - 16, 1, PALET.cahaya);
}

function jamDinding(ctx: Ctx) {
  const [cx, cy] = MANIFEST.jamDinding.pusat;
  cakram(ctx, cx, cy, MANIFEST.jamDinding.r, PALET.abuUngu);
  cakram(ctx, cx, cy, MANIFEST.jamDinding.r - 2, PALET.cahaya);
}

function karpet(ctx: Ctx) {
  const { x, y, w, h } = MANIFEST.karpet;
  kotak(ctx, x, y, w, h, PALET.marun);
  kotak(ctx, x + 2, y + 2, w - 4, h - 4, PALET.merahTua);
  const cy = y + h / 2;
  for (let dx = 14; dx < w - 8; dx += 14) {
    const cx = x + dx;
    for (let i = 0; i <= 5; i++) {
      kotak(ctx, cx - i, cy - 5 + i, 1 + i * 2, 1, PALET.merah);
      kotak(ctx, cx - i, cy + 5 - i, 1 + i * 2, 1, PALET.merah);
    }
  }
  kotak(ctx, x, y + h - 1, w, 1, PALET.hitam);
}

const D = MANIFEST.dekorasi;

function pipa(ctx: Ctx) {
  const { y, tebal, turun } = D.pipa;
  kotak(ctx, 0, y, MANIFEST.stage.lebar, tebal, PALET.abuUngu);
  kotak(ctx, 0, y, MANIFEST.stage.lebar, 1, PALET.abu);
  kotak(ctx, 0, y + tebal, MANIFEST.stage.lebar, 1, PALET.hitam);
  for (let x = 30; x < MANIFEST.stage.lebar; x += 70)
    kotak(ctx, x, y - 1, 3, tebal + 2, PALET.malam1);
  for (const t of turun) {
    kotak(ctx, t.x, y, tebal, t.y1 - y, PALET.abuUngu);
    kotak(ctx, t.x, y, 1, t.y1 - y, PALET.abu);
    kotak(ctx, t.x - 1, t.y1 - 3, tebal + 2, 3, PALET.malam1);
  }
}

function bingkaiFoto(ctx: Ctx) {
  const isi: [string, string, string][] = [
    [PALET.biru2, PALET.teal3, PALET.daun1],
    [PALET.bataTerang, PALET.jingga, PALET.cahaya],
    [PALET.biru1, PALET.biru4, PALET.pasir],
  ];
  D.bingkaiFoto.forEach((b, i) => {
    const [langit, gunung, tanah] = isi[i % isi.length];
    kotak(ctx, b.x, b.y, b.w, b.h, PALET.coklatTua);
    kotak(ctx, b.x, b.y, b.w, 1, PALET.coklat);
    kotak(ctx, b.x + 2, b.y + 2, b.w - 4, b.h - 4, langit);
    const tengah = b.x + Math.floor(b.w / 2);
    for (let j = 0; j < Math.floor((b.h - 4) / 2); j++) {
      kotak(ctx, tengah - j, b.y + b.h - 4 - Math.floor((b.h - 4) / 2) + j, j * 2 + 1, 1, gunung);
    }
    kotak(ctx, b.x + 2, b.y + b.h - 5, b.w - 4, 3, tanah);
    kotak(ctx, b.x + b.w - 7, b.y + 4, 2, 2, PALET.cahaya);
  });
}

function rakDinding(ctx: Ctx) {
  const { x, w, y } = D.rakDinding;
  const warna = [PALET.merah, PALET.biru3, PALET.emas, PALET.daun1, PALET.teal3];
  y.forEach((ry, i) => {
    kotak(ctx, x, ry, w, 3, PALET.coklat);
    kotak(ctx, x, ry + 3, w, 1, PALET.coklatTua);
    kotak(ctx, x + 4, ry + 4, 2, 4, PALET.coklatTua);
    kotak(ctx, x + w - 6, ry + 4, 2, 4, PALET.coklatTua);
    if (i === 0) {
      kotak(ctx, x + 4, ry - 6, 8, 6, PALET.bataMerah);
      cakram(ctx, x + 8, ry - 10, 4, PALET.daun1);
      kotak(ctx, x + 7, ry - 13, 2, 2, PALET.daun2);
      kotak(ctx, x + 20, ry - 9, 7, 9, PALET.teal1);
      kotak(ctx, x + 20, ry - 9, 7, 1, PALET.teal3);
      kotak(ctx, x + 34, ry - 12, 4, 12, PALET.cahaya);
      kotak(ctx, x + 35, ry - 14, 2, 2, PALET.lampu);
      kotak(ctx, x + 44, ry - 7, 10, 7, PALET.abuUngu);
      cakram(ctx, x + 49, ry - 4, 2, PALET.hitam);
    } else {
      let bx = x + 3;
      warna.forEach((c, j) => {
        const t = 9 + (j % 3) * 2;
        kotak(ctx, bx, ry - t, 4, t, c);
        kotak(ctx, bx, ry - t, 1, t, PALET.hitam);
        bx += 5;
      });
      kotak(ctx, bx + 2, ry - 4, 12, 4, PALET.marun);
      kotak(ctx, bx + 2, ry - 7, 12, 3, PALET.merah);
      kotak(ctx, x + w - 14, ry - 8, 9, 8, PALET.oyen);
      kotak(ctx, x + w - 13, ry - 10, 2, 2, PALET.oyen);
      kotak(ctx, x + w - 8, ry - 10, 2, 2, PALET.oyen);
      kotak(ctx, x + w - 12, ry - 6, 1, 1, PALET.hitam);
      kotak(ctx, x + w - 8, ry - 6, 1, 1, PALET.hitam);
    }
  });
}

function tanamanGantung(ctx: Ctx) {
  const { x, potY, panjang } = D.tanamanGantung;
  kotak(ctx, x, 0, 1, potY - 3, PALET.abu);
  garisPiksel(ctx, x, potY - 3, x - 5, potY, PALET.abu);
  garisPiksel(ctx, x, potY - 3, x + 5, potY, PALET.abu);
  const sulur: [number, number][] = [
    [-5, panjang - 4],
    [-2, panjang + 2],
    [2, panjang - 8],
    [5, panjang],
  ];
  sulur.forEach(([dx, p], i) => {
    const sx = x + dx;
    for (let j = 0; j < p; j++) {
      const gx = sx + Math.round(Math.sin((j + i * 3) / 4) * 1.2);
      kotak(ctx, gx, potY + 4 + j, 1, 1, PALET.daun1);
      if (j % 4 === i % 4) {
        const kiri = Math.floor(j / 4) % 2 === 0;
        kotak(ctx, kiri ? gx - 2 : gx + 1, potY + 4 + j, 2, 2, PALET.daun1);
        kotak(ctx, kiri ? gx - 2 : gx + 1, potY + 4 + j, 1, 1, PALET.daun2);
      }
    }
  });
  elips(ctx, x, potY - 1, 7, 3, PALET.daun1);
  kotak(ctx, x - 4, potY - 3, 3, 1, PALET.daun2);
  kotak(ctx, x + 1, potY - 4, 3, 1, PALET.daun2);
  kotak(ctx, x - 5, potY, 11, 6, PALET.bataMerah);
  kotak(ctx, x - 5, potY, 11, 1, PALET.jingga);
  kotak(ctx, x - 4, potY + 6, 9, 1, PALET.coklatTua);
}

function tanamanBesar(ctx: Ctx) {
  const { x, potY, potW, potH } = D.tanamanBesar;
  const daun: [number, number, number, number, number][] = [
    [-9, -30, 7, 4, -1],
    [9, -32, 7, 4, 1],
    [1, -40, 6, 4, 0],
    [-12, -16, 7, 4, -1],
    [12, -19, 7, 4, 1],
    [-4, -24, 6, 4, -1],
    [5, -12, 6, 3, 1],
  ];
  for (const [dx, dy] of daun) garisPiksel(ctx, x, potY - 2, x + dx, potY + dy, PALET.daun1);
  for (const [dx, dy, rx, ry, arah] of daun) {
    const cx = x + dx;
    const cy = potY + dy;
    elips(ctx, cx, cy, rx + 1, ry + 1, PALET.hitam);
    elips(ctx, cx, cy, rx, ry, PALET.daun1);
    elips(ctx, cx - arah, cy - 1, rx - 2, ry - 2, PALET.daun2);
    garisPiksel(ctx, cx - rx + 1, cy, cx + rx - 1, cy + arah, PALET.daun1);
    kotak(ctx, cx + (arah > 0 ? rx - 2 : -rx + 1), cy - 1, 1, 2, PALET.hitam);
  }
  kotak(ctx, x - potW / 2, potY, potW, potH, PALET.bataMerah);
  kotak(ctx, x - potW / 2 - 1, potY, potW + 2, 3, PALET.jingga);
  kotak(ctx, x - potW / 2 + 2, potY + 4, 1, potH - 6, PALET.kulit);
  kotak(ctx, x - potW / 2, potY + potH - 1, potW, 1, PALET.coklatTua);
}

function lampuLantai(ctx: Ctx) {
  const { x, kapY, dasarY } = D.lampuLantai;
  kotak(ctx, x - 1, kapY + 7, 2, dasarY - kapY - 9, PALET.abuUngu);
  kotak(ctx, x - 6, dasarY - 2, 12, 3, PALET.abuUngu);
  kotak(ctx, x - 6, dasarY - 2, 12, 1, PALET.abu);
  for (let i = 0; i < 8; i++) {
    const w = 8 + i;
    kotak(ctx, x - Math.floor(w / 2), kapY + i, w, 1, i < 2 ? PALET.cahaya : PALET.emas);
  }
  kotak(ctx, x - 8, kapY + 8, 16, 1, PALET.jingga);
}

function lemariRadio(ctx: Ctx) {
  const l = D.lemari;
  kotak(ctx, l.x, l.y, l.w, l.h, PALET.coklatTua);
  kotak(ctx, l.x, l.y, l.w, 2, PALET.coklat);
  kotak(ctx, l.x + 2, l.y + 4, l.w / 2 - 3, l.h - 6, PALET.coklat);
  kotak(ctx, l.x + l.w / 2 + 1, l.y + 4, l.w / 2 - 3, l.h - 6, PALET.coklat);
  kotak(ctx, l.x + l.w / 2 - 3, l.y + 12, 2, 3, PALET.emas);
  kotak(ctx, l.x + l.w / 2 + 2, l.y + 12, 2, 3, PALET.emas);
  for (let i = 0; i < 4; i++) {
    kotak(
      ctx,
      l.x + l.w / 2 + 3 + i * 4,
      l.y + 17,
      3,
      l.h - 20,
      [PALET.merah, PALET.biru3, PALET.hitam, PALET.emas][i],
    );
  }
  const r = D.radio;
  kotak(ctx, r.x, r.y, r.w, r.h, PALET.merahTua);
  kotak(ctx, r.x, r.y, r.w, 1, PALET.merah);
  kotak(ctx, r.x + 2, r.y + 2, 8, 6, PALET.hitam);
  for (let yy = 0; yy < 6; yy += 2) kotak(ctx, r.x + 2, r.y + 2 + yy, 8, 1, PALET.abuUngu);
  kotak(ctx, r.x + 12, r.y + 3, 6, 2, PALET.cahaya);
  cakram(ctx, r.x + 15, r.y + 7, 1, PALET.emas);
  kotak(ctx, r.x + r.w - 3, r.y - 6, 1, 6, PALET.abu);
  const k = D.kaktus;
  kotak(ctx, k.x, k.y + 6, 8, 6, PALET.bataMerah);
  kotak(ctx, k.x + 2, k.y - 2, 4, 8, PALET.daun1);
  kotak(ctx, k.x, k.y + 1, 2, 3, PALET.daun1);
  kotak(ctx, k.x + 6, k.y, 2, 3, PALET.daun1);
  kotak(ctx, k.x + 3, k.y - 1, 1, 6, PALET.daun2);
}

function kasurKucing(ctx: Ctx) {
  const { x, y, w, h } = D.kasurKucing;
  kotak(ctx, x, y + 2, w, h - 2, PALET.marun);
  kotak(ctx, x + 2, y, w - 4, 3, PALET.merahTua);
  kotak(ctx, x + 3, y + 3, w - 6, h - 6, PALET.teal1);
  kotak(ctx, x + 4, y + 4, w - 8, 1, PALET.teal3);
  kotak(ctx, x, y + h - 1, w, 1, PALET.hitam);
}

function neonMati(ctx: Ctx) {
  const n = D.neon;
  kotak(ctx, n.x - 2, n.y - 2, n.w + 4, n.h + 4, PALET.malam1);
}

export function gambarRuanganProsedural(ctx: Ctx) {
  dinding(ctx);
  pipa(ctx);
  lantai(ctx);
  bingkaiFoto(ctx);
  rakDinding(ctx);
  neonMati(ctx);
  rakBuku(ctx);
  tanamanGantung(ctx);
  lampuLantai(ctx);
  poster(ctx);
  jamDinding(ctx);
  karpet(ctx);
  kasurKucing(ctx);
  lemariRadio(ctx);
  meja(ctx);
  laptop(ctx);
  lampuMeja(ctx);
  tanaman(ctx);
  mug(ctx);
  tanamanBesar(ctx);
}

export function buatRuangan(gambar: HTMLImageElement | null): HTMLCanvasElement {
  const [kanvas, ctx] = buatKanvas(MANIFEST.stage.lebar, MANIFEST.stage.tinggi);
  if (gambar) {
    ctx.drawImage(gambar, 0, 0, MANIFEST.stage.lebar, MANIFEST.stage.tinggi);
  } else {
    gambarRuanganProsedural(ctx);
  }
  const { kaca } = MANIFEST.jendela;
  ctx.clearRect(kaca.x, kaca.y, kaca.w, kaca.h);
  return kanvas;
}
