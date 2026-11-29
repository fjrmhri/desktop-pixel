import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KODE = 'abcdefghijklmnopqrstuvwxyz0123456789';
const paletNama = Object.entries(
  JSON.parse(readFileSync(path.join(akar, 'src/adegan/palet.json'), 'utf8')),
);
const palet = paletNama.map(([, hex]) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const TRANSPARAN = -1;

const TARGET = {
  karakter: { pose: ['kerja', 'merokok', 'bersandar'], skalaHarapan: 8 },
  kucing: { pose: ['diam', 'jalan', 'lompat', 'duduk', 'tidur'], skalaHarapan: 12 },
};

function cariSumber(nama) {
  return ['png', 'jpg', 'jpeg', 'webp']
    .map((ext) => path.join(akar, 'aset-sumber', `${nama}.${ext}`))
    .find((f) => existsSync(f));
}

function labelWarna(r, g, b) {
  if (r > 170 && b > 170 && g < 110 && Math.abs(r - b) < 70) return TRANSPARAN;
  let terbaik = 0;
  let jarak = Infinity;
  for (let n = 0; n < palet.length; n++) {
    const p = palet[n];
    const d = 0.3 * (r - p[0]) ** 2 + 0.59 * (g - p[1]) ** 2 + 0.11 * (b - p[2]) ** 2;
    if (d < jarak) {
      jarak = d;
      terbaik = n;
    }
  }
  const dm = 0.3 * (r - 255) ** 2 + 0.59 * g ** 2 + 0.11 * (b - 255) ** 2;
  return dm < jarak ? TRANSPARAN : terbaik;
}

function komponen(lebar, tinggi, aktif) {
  const milik = new Int32Array(lebar * tinggi).fill(-1);
  const hasil = [];
  for (let i = 0; i < lebar * tinggi; i++) {
    if (!aktif(i) || milik[i] !== -1) continue;
    const id = hasil.length;
    const tumpuk = [i];
    milik[i] = id;
    const k = { sel: [], x0: Infinity, y0: Infinity, x1: -1, y1: -1 };
    while (tumpuk.length) {
      const c = tumpuk.pop();
      const x = c % lebar;
      const y = (c - x) / lebar;
      k.sel.push(c);
      k.x0 = Math.min(k.x0, x);
      k.y0 = Math.min(k.y0, y);
      k.x1 = Math.max(k.x1, x);
      k.y1 = Math.max(k.y1, y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= lebar || ny >= tinggi) continue;
          const n = ny * lebar + nx;
          if (milik[n] === -1 && aktif(n)) {
            milik[n] = id;
            tumpuk.push(n);
          }
        }
      }
    }
    hasil.push(k);
  }
  return hasil;
}

function cariGrid(tepi, panjang, harapan) {
  let terbaik = { skor: -1, s: harapan, x0: 0 };
  for (let s = harapan * 0.85; s <= harapan * 1.15; s += 0.01) {
    for (let x0 = 0; x0 < s; x0 += 0.25) {
      let jumlah = 0;
      let n = 0;
      for (let p = x0; p < panjang; p += s) {
        jumlah += tepi[Math.round(p)] ?? 0;
        n++;
      }
      const skor = jumlah / n;
      if (skor > terbaik.skor) terbaik = { skor, s, x0 };
    }
  }
  return terbaik;
}

function olahPose(lab, W, kotak, harapan) {
  const pad = Math.ceil(harapan * 2);
  const cx0 = Math.max(0, kotak.x0 - pad);
  const cy0 = Math.max(0, kotak.y0 - pad);
  const cx1 = Math.min(W.lebar, kotak.x1 + pad);
  const cy1 = Math.min(W.tinggi, kotak.y1 + pad);
  const w = cx1 - cx0;
  const h = cy1 - cy0;
  const at = (x, y) => lab[(cy0 + y) * W.lebar + cx0 + x];
  const tepiX = new Float64Array(w);
  const tepiY = new Float64Array(h);
  for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) if (at(x, y) !== at(x - 1, y)) tepiX[x]++;
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) !== at(x, y - 1)) tepiY[y]++;
  const gx = cariGrid(tepiX, w, harapan);
  const gy = cariGrid(tepiY, h, harapan);
  const s = (gx.s + gy.s) / 2;
  const kolom = [];
  for (let i = gx.x0 - s; i < w; i += s) kolom.push(i);
  const baris = [];
  for (let j = gy.x0 - s; j < h; j += s) baris.push(j);
  const m = s * 0.25;
  const grid = baris.map((yy) =>
    kolom.map((xx) => {
      const hitung = new Map();
      for (let y = Math.max(0, Math.round(yy + m)); y < Math.min(h, Math.round(yy + s - m)); y++) {
        for (
          let x = Math.max(0, Math.round(xx + m));
          x < Math.min(w, Math.round(xx + s - m));
          x++
        ) {
          const l = at(x, y);
          hitung.set(l, (hitung.get(l) ?? 0) + 1);
        }
      }
      let mode = TRANSPARAN;
      let maks = 0;
      for (const [l, n] of hitung) {
        if (n > maks) {
          maks = n;
          mode = l;
        }
      }
      return mode;
    }),
  );
  return { grid, s, ox: cx0 + gx.x0 - s, oy: cy0 + gy.x0 - s };
}

function bersihkan(grid) {
  const tinggi = grid.length;
  const lebar = grid[0].length;
  const flat = grid.flat();
  const kom = komponen(lebar, tinggi, (i) => flat[i] !== TRANSPARAN);
  kom.sort((a, b) => b.sel.length - a.sel.length);
  const dibuang = kom.slice(1).filter((k) => k.sel.length < 8);
  for (const k of dibuang) for (const c of k.sel) flat[c] = TRANSPARAN;
  const hasil = [];
  for (let y = 0; y < tinggi; y++) hasil.push(flat.slice(y * lebar, (y + 1) * lebar));
  return { grid: hasil, dibuang: dibuang.map((k) => k.sel.length) };
}

function pangkas(grid) {
  let y0 = 0;
  let y1 = grid.length - 1;
  let x0 = 0;
  let x1 = grid[0].length - 1;
  const kosongBaris = (y) => grid[y].every((l) => l === TRANSPARAN);
  const kosongKolom = (x) => grid.every((r) => r[x] === TRANSPARAN);
  while (y0 < y1 && kosongBaris(y0)) y0++;
  while (y1 > y0 && kosongBaris(y1)) y1--;
  while (x0 < x1 && kosongKolom(x0)) x0++;
  while (x1 > x0 && kosongKolom(x1)) x1--;
  return { grid: grid.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)), x0, y0 };
}

function keTeks(grid) {
  return grid.map((r) => r.map((l) => (l === TRANSPARAN ? '.' : KODE[l])).join(''));
}

async function pratinjau(berkas, daftar, skala) {
  const tinggi = Math.max(...daftar.map((g) => g.length));
  const lebarTotal = daftar.reduce((n, g) => n + g[0].length + 2, 0);
  const data = Buffer.alloc(lebarTotal * tinggi * 3);
  for (let i = 0; i < data.length; i += 3) {
    data[i] = 255;
    data[i + 2] = 255;
  }
  let ox = 0;
  for (const g of daftar) {
    g.forEach((r, y) => {
      r.forEach((l, x) => {
        if (l === TRANSPARAN) return;
        const j = ((tinggi - g.length + y) * lebarTotal + ox + x) * 3;
        [data[j], data[j + 1], data[j + 2]] = palet[l];
      });
    });
    ox += g[0].length + 2;
  }
  await sharp(data, { raw: { width: lebarTotal, height: tinggi, channels: 3 } })
    .resize(lebarTotal * skala, tinggi * skala, { kernel: 'nearest' })
    .png()
    .toFile(berkas);
}

async function olah(nama) {
  const sumber = cariSumber(nama);
  if (!sumber) {
    console.log(`Lewati ${nama}: aset-sumber/${nama}.(png|jpg|jpeg|webp) tidak ada.`);
    return null;
  }
  const { pose, skalaHarapan } = TARGET[nama];
  const gambar = sharp(sumber).removeAlpha();
  const meta = await gambar.metadata();
  const { data } = await gambar.raw().toBuffer({ resolveWithObject: true });
  const W = { lebar: meta.width, tinggi: meta.height };
  const lab = new Int16Array(W.lebar * W.tinggi);
  for (let i = 0; i < lab.length; i++)
    lab[i] = labelWarna(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);

  const F = 8;
  const lk = Math.floor(W.lebar / F);
  const tk = Math.floor(W.tinggi / F);
  const kasar = new Uint8Array(lk * tk);
  for (let y = 0; y < tk; y++) {
    for (let x = 0; x < lk; x++) {
      let n = 0;
      for (let yy = 0; yy < F; yy++) {
        for (let xx = 0; xx < F; xx++)
          if (lab[(y * F + yy) * W.lebar + x * F + xx] !== TRANSPARAN) n++;
      }
      kasar[y * lk + x] = n > F * F * 0.3 ? 1 : 0;
    }
  }
  const kom = komponen(lk, tk, (i) => kasar[i] === 1)
    .filter((k) => k.sel.length >= 40)
    .map((k) => ({ x0: k.x0 * F, y0: k.y0 * F, x1: (k.x1 + 1) * F, y1: (k.y1 + 1) * F }));
  const tengahY = W.tinggi / 2;
  kom.sort((a, b) => {
    const ra = (a.y0 + a.y1) / 2 > tengahY && pose.length > 3 ? 1 : 0;
    const rb = (b.y0 + b.y1) / 2 > tengahY && pose.length > 3 ? 1 : 0;
    return ra - rb || a.x0 - b.x0;
  });
  if (kom.length !== pose.length) {
    throw new Error(`${nama}: ditemukan ${kom.length} pose, seharusnya ${pose.length}.`);
  }
  const harapan = skalaHarapan * (W.lebar / 1536);
  const hasil = {};
  const grids = [];
  for (let i = 0; i < pose.length; i++) {
    const p = olahPose(lab, W, kom[i], harapan);
    const b = bersihkan(p.grid);
    const t = pangkas(b.grid);
    const info = {
      s: Number(p.s.toFixed(2)),
      lebar: t.grid[0].length,
      tinggi: t.grid.length,
      dibuang: b.dibuang,
    };
    console.log(`${nama}/${pose[i]}:`, info);
    const ujung = [];
    for (let y = kom[i].y0; y < kom[i].y1; y++) {
      for (let x = kom[i].x0; x < kom[i].x1; x++) {
        const j = (y * W.lebar + x) * 3;
        const r = data[j];
        const g = data[j + 1];
        const bb = data[j + 2];
        if (r > 215 && g > 110 && g < 200 && bb < 90) ujung.push([x, y]);
      }
    }
    let titikUjung = null;
    if (ujung.length > 0) {
      const ux = ujung.reduce((n, u) => n + u[0], 0) / ujung.length;
      const uy = ujung.reduce((n, u) => n + u[1], 0) / ujung.length;
      titikUjung = [Math.floor((ux - p.ox) / p.s) - t.x0, Math.floor((uy - p.oy) / p.s) - t.y0];
    }
    hasil[pose[i]] = { baris: keTeks(t.grid), ujung: titikUjung, piksel: ujung.length };
    grids.push(t.grid);
  }
  await pratinjau(path.join(akar, 'aset-sumber', 'bahan', `hasil-${nama}.png`), grids, 10);
  return hasil;
}

const keluaran = {
  palet: Object.fromEntries(paletNama.map(([, hex], i) => [KODE[i], hex])),
};
for (const nama of Object.keys(TARGET)) {
  const h = await olah(nama);
  if (h) keluaran[nama] = h;
}
const berkas = path.join(akar, 'src', 'adegan', 'sprite', 'pose-gambar.json');
writeFileSync(berkas, JSON.stringify(keluaran, null, 2) + '\n');
console.log(`Tersimpan: ${path.relative(akar, berkas)}`);
