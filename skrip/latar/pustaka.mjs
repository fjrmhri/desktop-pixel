export const LEBAR = 480;
export const TINGGI = 270;

export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const campur = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const kali = (a, f) => a.map((v) => v * f);
export const jepit = (v, a, b) => Math.max(a, Math.min(b, v));

export function buatAcak(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function derau(x, y = 0, seed = 0) {
  let h =
    (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function derauHalus(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const t = f * f * (3 - 2 * f);
  return derau(i, 0, seed) * (1 - t) + derau(i + 1, 0, seed) * t;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export function tangga(warna, t, x, y, kuat = 1) {
  const p = jepit(t, 0, 0.9999) * (warna.length - 1);
  const i = Math.floor(p);
  const f = 0.5 + (p - i - 0.5) / Math.max(0.001, kuat);
  return f > bayer(x, y) ? warna[Math.min(i + 1, warna.length - 1)] : warna[i];
}

/** Kanvas bahan: warna dasar, kedalaman (kabut udara), dan warna pancaran lampu per piksel. */
export class Kanvas {
  constructor() {
    const n = LEBAR * TINGGI;
    this.rgb = new Float32Array(n * 3);
    this.a = new Uint8Array(n);
    this.jauh = new Float32Array(n);
    this.pancar = new Float32Array(n * 4);
    this.cahaya = [];
    /** 0 latar, 1 benda di depan penghuni bergerak, 3 dedaunan depan yang ikut angin. */
    this.tanda = new Uint8Array(n);
    this.mode = 0;
    this.haze = 0;
    this.klip = null;
  }

  titik(x, y, w, nyala = null, kuat = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= LEBAR || y >= TINGGI || !w) return;
    if (this.klip && !this.klip(x, y)) return;
    const i = y * LEBAR + x;
    this.rgb.set(w, i * 3);
    this.a[i] = 1;
    this.jauh[i] = this.haze;
    this.tanda[i] = this.mode;
    if (nyala) this.pancar.set([...nyala, kuat], i * 4);
    else this.pancar[i * 4 + 3] = 0;
  }

  kotak(x, y, w, h, c, nyala = null, kuat = 1) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++)
      for (let i = 0; i < Math.round(w); i++) this.titik(x + i, y + j, c, nyala, kuat);
  }

  isi(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y < y1; y++)
      for (let x = Math.floor(x0); x < x1; x++) {
        const r = fn(x, y);
        if (!r) continue;
        if (Array.isArray(r[0])) this.titik(x, y, r[0], r[1], r[2] ?? 1);
        else this.titik(x, y, r);
      }
  }

  garis(x0, y0, x1, y1, c, tebal = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      if (tebal === 1) this.titik(x, y, c);
      else this.kotak(x - tebal / 2, y - tebal / 2, tebal, tebal, c);
    }
  }

  cakram(cx, cy, r, c, nyala = null) {
    for (let y = -Math.ceil(r); y <= r; y++)
      for (let x = -Math.ceil(r); x <= r; x++)
        if (x * x + y * y <= r * r + 0.3) this.titik(cx + x, cy + y, c, nyala);
  }

  elips(cx, cy, rx, ry, fn) {
    this.isi(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 0.985) return null;
      return typeof fn === 'function' ? fn(x, y, dx, dy) : fn;
    });
  }

  lampu(x, y, r, warna, kuat = 0.34) {
    this.cahaya.push({ x, y, r, warna, kuat });
  }

  /** Rumpun daun/bunga: gumpalan gelap ke terang, cahaya dari kiri atas. */
  rumpun(titik, warna, seed, { r = 4, rapat = 1, bintik = null } = {}) {
    const acak = buatAcak(seed);
    const n = warna.length;
    for (let l = 0; l < n; l++) {
      const f = l / Math.max(1, n - 1);
      for (const [cx, cy, rx, ry] of titik) {
        const jml = Math.max(3, Math.round(((rx * ry) / (r * r)) * 2.6 * rapat * (1 - f * 0.35)));
        for (let i = 0; i < jml; i++) {
          const s = acak() * Math.PI * 2;
          const j = Math.sqrt(acak()) * (1 - f * 0.3);
          const x = cx + Math.cos(s) * rx * j - f * rx * 0.16;
          const y = cy + Math.sin(s) * ry * j - f * ry * 0.34;
          const rr = Math.max(1, r * (1 - f * 0.62) * (0.7 + acak() * 0.6));
          this.isi(x - rr - 1, y - rr, x + rr + 2, y + rr + 1, (px, py) => {
            const dx = (px - x) / (rr * 1.15);
            const dy = (py - y) / (rr * 0.85);
            const d = dx * dx + dy * dy;
            if (d > 1 || (d > 0.55 && derau(px, py, seed + l) < 0.45)) return null;
            return warna[l];
          });
        }
      }
    }
    if (bintik)
      for (const [cx, cy, rx, ry] of titik)
        for (let i = 0; i < (rx * ry) / 9; i++) {
          const s = acak() * 6.28;
          const j = Math.sqrt(acak());
          this.titik(
            cx + Math.cos(s) * rx * j,
            cy + Math.sin(s) * ry * j,
            bintik[Math.floor(acak() * bintik.length)],
          );
        }
  }

  /** Bidang perspektif (dinding, atap, tanah) dengan titik hilang (vx, vy). */
  bidang({ vx, vy, sisi, a0, a1, h0, h1, z0, z1 }, fn) {
    const batas = [];
    for (const z of [z0, z1])
      for (const [a, h] of [
        [a0, h0],
        [a1, h1],
      ])
        batas.push([vx - (sisi * a) / z, vy + h / z]);
    const xs = batas.map((b) => b[0]);
    const ys = batas.map((b) => b[1]);
    this.isi(
      jepit(Math.min(...xs) - 1, 0, LEBAR),
      jepit(Math.min(...ys) - 1, 0, TINGGI),
      jepit(Math.max(...xs) + 2, 0, LEBAR),
      jepit(Math.max(...ys) + 2, 0, TINGGI),
      (x, y) => {
        const dx = (vx - (x + 0.5)) * sisi;
        const dy = y + 0.5 - vy;
        const da = a1 - a0;
        const dh = h1 - h0;
        const pembagi = dy * da - dx * dh;
        if (Math.abs(pembagi) < 1e-6) return null;
        const s = (dx * h0 - dy * a0) / pembagi;
        if (s < 0 || s > 1) return null;
        const a = a0 + da * s;
        const h = h0 + dh * s;
        const z = Math.abs(dx) > Math.abs(dy) ? a / dx : h / dy;
        if (!(z >= z0 && z <= z1)) return null;
        return fn(z, s, h, x, y, a);
      },
    );
  }
}

/** Atap pagoda/kuil Jepang dengan ujung melengkung naik. */
function atapJepang(k, cx, y, wAtas, wBawah, t, w) {
  for (let j = 0; j < t; j++) {
    const f = (j + 1) / t;
    const setengah = Math.round(wAtas / 2 + (wBawah / 2 - wAtas / 2) * Math.pow(f, 1.7));
    for (let x = -setengah; x <= setengah; x++) {
      const tepi = Math.abs(x) / setengah;
      const c =
        j === 0
          ? w.atapTerang
          : (x + 200) % 3 === 0
            ? w.atapGelap
            : x < 0
              ? w.atap
              : campur(w.atap, w.atapGelap, 0.45);
      k.titik(cx + x, y + j, tepi > 0.93 ? w.atapTerang : c);
    }
  }
  const s = Math.round(wBawah / 2);
  for (let x = -s; x <= s; x++) k.titik(cx + x, y + t, w.atapGelap);
  for (const a of [-1, 1]) {
    k.titik(cx + a * (s + 1), y + t - 1, w.atapTerang);
    k.titik(cx + a * (s + 2), y + t - 2, w.atapTerang);
    k.titik(cx + a * (s + 1), y + t, w.atapGelap);
  }
}

export function pagoda(
  k,
  cx,
  dasarY,
  w,
  { lebar = 46, tingkat = 5, badan = 9, atap = 8, nyala = null } = {},
) {
  let y = dasarY;
  for (let i = 0; i < tingkat; i++) {
    const f = 1 - i * 0.1;
    const lb = Math.round((lebar * 0.56 * f) / 2) * 2;
    const la = lebar * f;
    y -= badan;
    for (let j = 0; j < badan; j++)
      for (let x = -lb / 2; x <= lb / 2; x++) {
        const kolom = Math.abs(x) === lb / 2 || Math.abs(x) === Math.round(lb / 6);
        const tengah = Math.abs(x) < Math.round(lb / 6);
        let c = kolom ? w.kayu : tengah ? w.gelap : w.dinding;
        let n = null;
        if (j === 0 || j === 1) c = (x + 100) % 3 === 0 ? w.kayuTerang : w.kayuGelap;
        else if (j === badan - 1) c = w.kayuTerang;
        else if (j === badan - 3) c = w.kayu;
        else if (!kolom && nyala && (tengah ? x % 2 !== 0 : j > 2 && j < badan - 3)) n = nyala;
        if (x > lb / 4) c = kali(c, 0.82);
        k.titik(cx + x, y + j, c, n, 0.95);
      }
    y -= atap;
    const lbAtas = i === tingkat - 1 ? 3 : Math.round((lebar * 0.56 * (f - 0.1)) / 2) * 2 + 4;
    atapJepang(k, cx, y, lbAtas, la, atap, w);
  }
  const tinggiPuncak = Math.round(lebar * 0.42);
  k.kotak(cx, y - tinggiPuncak, 1, tinggiPuncak, w.emas);
  for (let j = 3; j < tinggiPuncak - 3; j += 2)
    k.kotak(
      cx - (j > tinggiPuncak * 0.6 ? 1 : 2),
      y - j,
      j > tinggiPuncak * 0.6 ? 3 : 5,
      1,
      w.emasGelap,
    );
  k.titik(cx, y - tinggiPuncak - 1, w.emas);
  return y - tinggiPuncak;
}

export const WARNA_PAGODA = {
  atap: hex('#46566e'),
  atapTerang: hex('#7f93a8'),
  atapGelap: hex('#2c3850'),
  kayu: hex('#c8452f'),
  kayuTerang: hex('#e8714a'),
  kayuGelap: hex('#8a2b2b'),
  dinding: hex('#efe0c6'),
  gelap: hex('#5a2a2e'),
  emas: hex('#f0c25a'),
  emasGelap: hex('#b07f35'),
};

const FASE = {
  pagi: {
    terang: [1.05, 0.96, 0.93],
    bayang: [0.8, 0.74, 0.92],
    kabut: hex('#f4cfc0'),
    kuatKabut: 0.95,
    lampu: 0,
  },
  siang: {
    terang: [1.03, 1.02, 0.99],
    bayang: [0.88, 0.94, 1.06],
    kabut: hex('#b9dcee'),
    kuatKabut: 0.8,
    lampu: 0,
  },
  sore: {
    terang: [1.12, 0.79, 0.62],
    bayang: [0.62, 0.46, 0.7],
    kabut: hex('#ee9a72'),
    kuatKabut: 0.9,
    lampu: 0.75,
  },
  malam: {
    terang: [0.36, 0.43, 0.68],
    bayang: [0.2, 0.24, 0.48],
    kabut: hex('#2b3d68'),
    kuatKabut: 0.85,
    lampu: 1,
  },
};
export const NAMA_FASE = Object.keys(FASE);

export const LANGIT = {
  pagi: ['#7fa9d6', '#b9c6e4', '#f0cdd0', '#fbdcb8'],
  siang: ['#2f7fd0', '#58a5e2', '#92cbef', '#cdebf5'],
  sore: ['#4b3b7d', '#a24f86', '#ec7a69', '#fbb869'],
  malam: ['#0c1030', '#16204d', '#263869', '#41558a'],
};

/** Menerapkan warna fase, cahaya lampu, lalu pantulan air. Menghasilkan RGBA. */
export function render(k, fase, { air = null, horison = 130 } = {}) {
  const F = FASE[fase];
  const n = LEBAR * TINGGI;
  const out = new Uint8ClampedArray(n * 4);
  const langit = LANGIT[fase].map(hex);
  for (let i = 0; i < n; i++) {
    if (!k.a[i]) continue;
    let c = [k.rgb[i * 3], k.rgb[i * 3 + 1], k.rgb[i * 3 + 2]];
    const l = (c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15) / 255;
    c = c.map((v, j) => v * (F.bayang[j] + (F.terang[j] - F.bayang[j]) * jepit(l * 1.5, 0, 1)));
    c = campur(c, F.kabut, k.jauh[i] * F.kuatKabut);
    const p = k.pancar[i * 4 + 3] * F.lampu;
    if (p > 0) c = campur(c, [k.pancar[i * 4], k.pancar[i * 4 + 1], k.pancar[i * 4 + 2]], p);
    out.set([...c, 255], i * 4);
  }
  if (F.lampu > 0)
    for (const { x: cx, y: cy, r, warna, kuat } of k.cahaya)
      for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(TINGGI, cy + r); y++)
        for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(LEBAR, cx + r); x++) {
          const i = (y * LEBAR + x) * 4;
          const d = Math.hypot(x - cx, (y - cy) * 1.1) / r;
          if (!out[i + 3] || d > 1) continue;
          const t = Math.ceil(jepit(1 - d + (bayer(x, y) - 0.5) * 0.12, 0, 1) * 5) / 5;
          const g = t * t * kuat * F.lampu;
          for (let j = 0; j < 3; j++)
            out[i + j] = 255 - ((255 - out[i + j]) * (255 - warna[j] * g)) / 255;
        }
  if (air) {
    const salin = out.slice();
    const warnaAir = air.warna[fase].map(hex);
    for (let y = air.y0; y < air.y1; y++)
      for (let x = 0; x < LEBAR; x++) {
        const i = (y * LEBAR + x) * 4;
        if (!air.topeng(x, y)) continue;
        const d = y - air.y0;
        const f = d / (air.y1 - air.y0);
        const geser = Math.round(
          Math.sin(y * 1.9 + Math.sin(x * 0.05 + y) * 1.3) * (0.6 + f * 2.6),
        );
        const sy = Math.round(air.garis(x, y) - (y - air.garis(x, y)) * air.pampat);
        const sx = jepit(x + geser, 0, LEBAR - 1);
        const s = (jepit(sy, 0, TINGGI - 1) * LEBAR + sx) * 4;
        const pantul =
          salin[s + 3] && k.jauh[s / 4] > 0
            ? [salin[s], salin[s + 1], salin[s + 2]]
            : campur(langit[1], langit[3], jepit(sy / horison, 0, 1));
        let c = campur(pantul, warnaAir[1], air.pekat + f * 0.18);
        const r = derau(Math.floor((x + derau(y, 3) * 20) / (5 + f * 9)), y, 5);
        if (r > 0.9) c = campur(c, warnaAir[2], air.riak ?? 0.45);
        else if (r < 0.18) c = campur(c, warnaAir[0], air.riak ?? 0.45);
        out.set([...c, 255], i);
      }
  }
  return out;
}
