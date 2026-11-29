import { buatAcak, bulat } from '../acak';
import { buatKanvas, cakram, kotak, titik, type Ctx } from '../gambar';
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

export function gambarRuanganProsedural(ctx: Ctx) {
  dinding(ctx);
  lantai(ctx);
  rakBuku(ctx);
  poster(ctx);
  jamDinding(ctx);
  karpet(ctx);
  meja(ctx);
  laptop(ctx);
  lampuMeja(ctx);
  tanaman(ctx);
  mug(ctx);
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
