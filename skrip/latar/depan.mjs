import { Kanvas, LEBAR, TINGGI, derau, hex, jepit, kali } from './pustaka.mjs';

const KAYU = ['#3d2430', '#5e3a36', '#83523f', '#a86f4b', '#cf9762', '#edc48a'].map(hex);
const TINTA = hex('#241826');

/** Kanvas teras; `gantung` memuat lampion atau dedaunan yang berayun. */
export function kanvasDepan() {
  const k = new Kanvas();
  k.gantung = new Kanvas();
  return k;
}

function papanKayu(k, x, y, w, h, nada = 2) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const serat = derau((x + i) >> 3, y + j, 3) * 0.7 + derau((x + i) >> 1, y + j, 4) * 0.3;
      k.titik(x + i, y + j, KAYU[nada + (serat > 0.78 ? 1 : serat < 0.16 ? -1 : 0)]);
    }
}

function panel(k, x, y, w, h) {
  papanKayu(k, x, y, w, h, 2);
  k.kotak(x, y, w, 1, KAYU[1]);
  k.kotak(x, y, 1, h, KAYU[1]);
  k.kotak(x, y + h - 1, w, 1, KAYU[3]);
  k.kotak(x + w - 1, y, 1, h, KAYU[3]);
}

/** Meja, laptop, lampu, mug, tanaman, meja kecil radio, kasur kucing. Posisinya sama di semua latar. */
export function perabot(k) {
  k.isi(150, 211, 332, 219, (x, y) => {
    const i = y * LEBAR + x;
    if (!k.a[i] || (y > 215 && (x + y) % 2)) return null;
    return kali([k.rgb[i * 3], k.rgb[i * 3 + 1], k.rgb[i * 3 + 2]], 0.62);
  });
  // Rongga kaki
  k.kotak(158, 174, 164, 38, KAYU[0]);
  k.kotak(206, 176, 64, 34, hex('#2c1a2a'));
  k.kotak(206, 176, 64, 3, TINTA);
  // Kabinet kiri
  papanKayu(k, 158, 174, 48, 39, 2);
  k.kotak(158, 174, 1, 39, KAYU[3]);
  panel(k, 163, 180, 38, 27);
  k.kotak(196, 191, 2, 5, hex('#f0c25a'));
  // Laci kanan
  papanKayu(k, 270, 174, 52, 39, 2);
  for (const y of [178, 190, 202]) {
    panel(k, 274, y, 44, 10);
    k.kotak(292, y + 4, 8, 1, hex('#f0c25a'));
    k.kotak(292, y + 5, 8, 1, hex('#8d5b34'));
  }
  k.kotak(269, 174, 1, 39, TINTA);
  k.kotak(206, 174, 1, 39, TINTA);
  k.kotak(158, 212, 48, 2, TINTA);
  k.kotak(270, 212, 52, 2, TINTA);
  k.kotak(158, 174, 164, 2, KAYU[0]);
  // Permukaan
  papanKayu(k, 155, 167, 170, 5, 3);
  k.kotak(155, 166, 170, 1, KAYU[5]);
  k.kotak(155, 172, 170, 2, KAYU[1]);
  k.kotak(154, 167, 1, 6, TINTA);
  k.kotak(325, 167, 1, 6, TINTA);
  k.kotak(155, 174, 170, 1, TINTA);
  // Laptop
  k.kotak(223, 148, 34, 21, TINTA);
  k.kotak(224, 149, 32, 20, hex('#59657e'));
  k.kotak(224, 149, 32, 1, hex('#a9b7c8'));
  k.kotak(226, 150, 28, 18, hex('#1d3156'));
  k.kotak(219, 168, 42, 3, hex('#8f9cb0'));
  k.kotak(219, 168, 42, 1, hex('#d3dde6'));
  k.kotak(219, 171, 42, 1, KAYU[1]);
  // Tetikus
  k.kotak(258, 170, 4, 2, hex('#e8e2ea'));
  k.kotak(258, 171, 4, 1, hex('#8f8aa6'));
  // Lampu meja
  for (let j = 0; j < 7; j++)
    k.kotak(
      166 - Math.floor(j / 1.6) + 1,
      148 + j,
      7 + Math.floor(j / 1.6) * 2,
      1,
      hex(j === 0 ? '#ffe9b0' : j < 5 ? '#f2bd5c' : '#c98440'),
    );
  k.kotak(169, 155, 2, 11, hex('#7a6170'));
  k.kotak(169, 155, 1, 11, hex('#b69aa0'));
  k.kotak(165, 166, 10, 2, hex('#7a6170'));
  k.kotak(165, 166, 10, 1, hex('#b69aa0'));
  // Mug
  k.kotak(262, 162, 6, 7, hex('#f4e6cc'));
  k.kotak(262, 162, 6, 1, hex('#6a4030'));
  k.kotak(267, 163, 1, 6, hex('#c9a98c'));
  k.kotak(262, 165, 5, 1, hex('#d2603f'));
  k.kotak(268, 163, 2, 1, hex('#f4e6cc'));
  k.kotak(269, 164, 1, 2, hex('#f4e6cc'));
  k.kotak(268, 166, 2, 1, hex('#c9a98c'));
  // Tanaman meja
  k.kotak(312, 162, 10, 2, hex('#e08a5a'));
  k.kotak(313, 164, 8, 5, hex('#bd5f43'));
  k.kotak(313, 164, 2, 5, hex('#d97a50'));
  k.rumpun([[317, 154, 8, 7]], ['#22483f', '#35694c', '#559259', '#8dc06c'].map(hex), 71, {
    r: 2.4,
    rapat: 1.3,
  });
  // Meja kecil dan radio
  k.kotak(335, 172, 44, 3, KAYU[3]);
  k.kotak(335, 172, 44, 1, KAYU[5]);
  k.kotak(337, 175, 40, 1, TINTA);
  papanKayu(k, 337, 176, 40, 4, 2);
  for (const x of [337, 374]) {
    k.kotak(x, 176, 3, 29, KAYU[2]);
    k.kotak(x, 176, 1, 29, KAYU[3]);
  }
  k.kotak(340, 194, 34, 2, KAYU[3]);
  k.kotak(340, 196, 34, 1, KAYU[0]);
  [
    ['#c65342', 9],
    ['#3d7d92', 11],
    ['#e0b04c', 8],
    ['#5b8a5a', 10],
    ['#8a5a86', 11],
  ].forEach(([c, h], i) => {
    k.kotak(343 + i * 5, 194 - h, 4, h, hex(c));
    k.kotak(343 + i * 5, 194 - h, 1, h, kali(hex(c), 1.25));
  });
  k.kotak(338, 161, 21, 11, TINTA);
  k.kotak(339, 162, 19, 9, hex('#c44d42'));
  k.kotak(339, 162, 19, 1, hex('#ee8b66'));
  k.kotak(341, 164, 7, 5, hex('#3a2230'));
  for (const y of [164, 166, 168]) k.kotak(341, y, 7, 1, hex('#8e6a68'));
  k.kotak(350, 164, 6, 2, hex('#ffe2a0'));
  k.kotak(351, 168, 2, 2, hex('#f0c25a'));
  k.kotak(354, 168, 2, 2, hex('#f0c25a'));
  k.garis(356, 160, 360, 152, hex('#b8c0c8'));
  k.kotak(366, 166, 8, 6, hex('#bd5f43'));
  k.kotak(366, 166, 8, 1, hex('#e08a5a'));
  k.kotak(368, 157, 4, 9, hex('#4b8a56'));
  k.kotak(368, 157, 1, 9, hex('#8dc06c'));
  k.kotak(366, 160, 2, 3, hex('#4b8a56'));
  k.kotak(372, 158, 2, 3, hex('#35694c'));
  // Kasur kucing
  k.elips(437, 206, 22, 8, TINTA);
  k.elips(437, 205, 21, 7, hex('#b0604c'));
  k.elips(437, 204, 21, 6, hex('#d98a62'));
  k.elips(437, 203, 17, 4, hex('#6d3c44'));
  k.elips(437, 204, 16, 3, hex('#f0d9b4'));
  sudutNyaman(k);
}

const WOL = ['#a8804f', '#cda570', '#ecd0a0', '#fbeccb'].map(hex);
const WOL_BATA = ['#7c3530', '#a84d3c', '#cf6f50', '#e99a72'].map(hex);
const WOL_LUMUT = ['#4c5a3a', '#6b7c4c', '#92a268', '#bcc68c'].map(hex);

function lilin(k, x, dasar, t) {
  k.kotak(x, dasar - t, 5, t, hex('#f6e4c2'));
  k.kotak(x, dasar - t, 1, t, hex('#fff6de'));
  k.kotak(x + 4, dasar - t, 1, t, hex('#d3b286'));
  k.kotak(x + 3, dasar - t, 1, 3, hex('#fff6de'));
  k.titik(x + 2, dasar - t - 1, hex('#4a2f2a'));
}

/** Pouf rajut berisi buku dan cokelat hangat, keranjang wol, lilin, dan kue di meja. */
function sudutNyaman(k) {
  // Pouf
  bayang(k, 387, 253, 25, 6);
  k.elips(387, 242, 20, 12, (x, y, dx, dy) => {
    if (dx * dx + dy * dy > 0.9) return hex('#5a3a34');
    const rusuk = Math.abs(((dx * 5.5 * (1.15 - Math.abs(dy) * 0.25) + 20.5) % 1) - 0.5);
    const rajut = (x + (y >> 1)) % 2 ? 0.06 : 0;
    const n = 0.82 - dy * 0.38 - dx * 0.2 - (rusuk > 0.36 ? 0.3 : 0) - rajut;
    return WOL[jepit(Math.floor(n * 4), 0, 3)];
  });
  k.elips(387, 235, 17, 5, WOL_BATA[0]);
  k.elips(387, 234, 17, 5, (x, y, dx, dy) => {
    if (dx * dx + dy * dy > 0.86) return WOL_BATA[3];
    return (x >> 1) % 5 === 0 || y % 4 === 0 ? WOL_BATA[3] : WOL_BATA[(x + y) % 2 ? 2 : 1];
  });
  // Buku terbuka
  k.kotak(373, 232, 17, 4, hex('#5a3a34'));
  k.kotak(374, 230, 7, 5, hex('#fff3d8'));
  k.kotak(382, 230, 7, 5, hex('#f3dfb8'));
  k.kotak(381, 231, 1, 4, hex('#c9a878'));
  for (const y of [231, 233]) {
    k.kotak(375, y, 5, 1, hex('#cdb08a'));
    k.kotak(383, y, 5, 1, hex('#bb9c76'));
  }
  // Cokelat hangat
  k.kotak(393, 226, 7, 8, hex('#6f8f86'));
  k.kotak(393, 226, 1, 8, hex('#a5c2b2'));
  k.kotak(399, 227, 1, 7, hex('#48655f'));
  k.kotak(394, 226, 5, 1, hex('#6a3a2a'));
  k.kotak(395, 225, 2, 2, hex('#fff6e8'));
  k.kotak(400, 228, 2, 1, hex('#6f8f86'));
  k.kotak(401, 229, 1, 3, hex('#6f8f86'));
  k.kotak(400, 232, 2, 1, hex('#48655f'));
  // Keranjang selimut dan benang
  bayang(k, 130, 243, 20, 5);
  bulat(k, 122, 221, 6, 6, WOL_BATA);
  bulat(k, 139, 222, 6, 5, WOL_LUMUT);
  bulat(k, 131, 219, 6, 6, WOL);
  for (const [x, y, c] of [
    [119, 219, WOL_BATA[0]],
    [128, 217, WOL[0]],
    [136, 221, WOL_LUMUT[0]],
  ]) {
    k.garis(x, y, x + 5, y + 4, c);
    k.garis(x + 1, y - 2, x + 7, y + 2, c);
  }
  for (let j = 0; j < 18; j++) {
    const s = 15 - Math.floor(j / 5);
    for (let i = -s; i <= s; i++) {
      const anyam = (Math.floor((i + 40) / 3) + Math.floor(j / 2)) % 2;
      k.titik(
        130 + i,
        225 + j,
        Math.abs(i) === s ? TINTA : hex(anyam ? '#b98451' : i < 0 ? '#d9a86c' : '#8f5f38'),
      );
    }
  }
  k.kotak(114, 224, 33, 2, hex('#edc48a'));
  k.kotak(119, 243, 23, 1, TINTA);
  // Ujung selimut menjuntai
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 9; i++)
      k.titik(
        137 + i,
        224 + j,
        j === 11 && i % 2 ? hex('#5a3a34') : WOL[j % 5 === 3 ? 0 : (i + j) % 3 ? 3 : 2],
      );
  for (let i = 0; i < 9; i += 2) k.kotak(137 + i, 236, 1, 2, WOL[3]);
  // Lilin lantai dan lilin meja
  bayang(k, 336, 218, 11, 3);
  lilin(k, 328, 218, 11);
  lilin(k, 334, 219, 7);
  lilin(k, 340, 218, 9);
  k.kotak(180, 161, 8, 7, hex('#b9774f'));
  k.kotak(180, 161, 1, 7, hex('#e3a878'));
  k.kotak(187, 161, 1, 7, hex('#7d4a38'));
  k.kotak(181, 161, 6, 1, hex('#ffeec4'));
  k.titik(184, 160, hex('#4a2f2a'));
  // Piring kue
  k.kotak(272, 167, 12, 1, hex('#fff6e8'));
  k.kotak(273, 168, 10, 1, hex('#bfa695'));
  for (const [x, y] of [
    [273, 164],
    [279, 164],
    [276, 161],
  ]) {
    k.kotak(x, y, 4, 3, hex('#d49a5c'));
    k.kotak(x, y, 4, 1, hex('#efc284'));
    k.titik(x + 1, y + 1, hex('#5e3528'));
    k.titik(x + 3, y + 2, hex('#5e3528'));
  }
}

/** Lantai papan (Jepang) dengan garis menuju titik hilang. */
export function lantaiPapan(k, y0, ramp) {
  k.isi(0, y0, LEBAR, TINGGI, (x, y) => {
    const f = y - y0;
    const baris = f < 8 ? 0 : f < 18 ? 1 : f < 30 ? 2 : f < 44 ? 3 : f < 60 ? 4 : 5;
    const batas = [0, 8, 18, 30, 44, 60][baris];
    if (f === batas) return ramp[4];
    if ([7, 17, 29, 43, 59].includes(f)) return ramp[0];
    const sambung = Math.floor((x + derau(baris, 1) * 200) / 86);
    if (Math.floor((x + 1 + derau(baris, 1) * 200) / 86) !== sambung) return ramp[0];
    const nada = derau(sambung, baris, 7);
    const serat = derau((x + baris * 31) >> 4, y, 11) * 0.65 + derau(x >> 2, y, 12) * 0.35;
    return ramp[
      jepit(
        2 + (nada > 0.7 ? 1 : nada < 0.25 ? -1 : 0) + (serat > 0.8 ? 1 : serat < 0.17 ? -1 : 0),
        0,
        4,
      )
    ];
  });
}

/** Lantai ubin perspektif (Italia). */
export function lantaiUbin(k, y0, warna, nat, terang) {
  const vy = y0 - 52;
  k.isi(0, y0, LEBAR, TINGGI, (x, y) => {
    const z = 100 / (y - vy);
    const u = (x - 240) * z * 0.021;
    const v = z * 6.1;
    const iu = Math.floor(u);
    const iv = Math.floor(v);
    const lebarNat = 0.024 * z + 0.02;
    if (u - iu < lebarNat || v - iv < 0.07) return nat;
    if (u - iu < lebarNat * 2 || v - iv > 0.93) return terang;
    const n = derau(iu, iv, 5);
    const b = derau(x >> 1, y, 6);
    return warna[
      jepit(Math.floor(n * warna.length) + (b > 0.93 ? 1 : b < 0.06 ? -1 : 0), 0, warna.length - 1)
    ];
  });
}

export function karpet(k, warna) {
  const { dasar, motif, tepi, rumbai } = warna;
  for (let y = 222; y < 252; y++) {
    const f = (y - 222) / 29;
    const kiri = Math.round(172 - f * 14);
    const kanan = 480 - kiri;
    for (let x = kiri; x < kanan; x++) {
      const u = (x - 240) / (kanan - 240);
      const tepiJarak = Math.min(1 - Math.abs(u), (f < 0.5 ? f : 1 - f) * 1.0);
      let c = dasar;
      if (tepiJarak < 0.035) c = tepi;
      else if (tepiJarak < 0.09) c = motif;
      else if (tepiJarak < 0.12) c = tepi;
      else {
        const p = Math.abs(((((u * 3.5) % 1) + 1.5) % 1) - 0.5) * 2;
        const q = Math.abs(f - 0.5) * 2.2;
        const d = p + q;
        if (d < 0.25) c = tepi;
        else if (d < 0.5) c = motif;
        else if (d > 0.88 && d < 1.0) c = motif;
      }
      if (derau(x, y, 8) > 0.86) c = kali(c, 0.9);
      k.titik(x, y, c);
    }
    if (y % 2) {
      k.kotak(kiri - 4, y, 4, 1, rumbai);
      k.kotak(kanan, y, 4, 1, rumbai);
    }
  }
  k.kotak(157, 252, 166, 1, TINTA);
}

export function lampion(k, x, y, w, h, badan, gelap, garis) {
  k.kotak(x, 0, 1, y, TINTA);
  k.kotak(x - w / 4, y, w / 2 + 1, 2, TINTA);
  for (let j = 0; j < h; j++) {
    const f = (j + 0.5) / h;
    const s = Math.round((w / 2) * Math.min(1, Math.sin(f * Math.PI) * 0.55 + 0.6));
    for (let i = -s; i <= s; i++)
      k.titik(x + i, y + 2 + j, j % 3 === 2 ? gelap : i > s * 0.45 ? garis : badan);
  }
  k.kotak(x - w / 4, y + 2 + h, w / 2 + 1, 2, TINTA);
  k.kotak(x, y + 4 + h, 1, 4, hex('#c44d42'));
}

const DAUN = ['#1f3f38', '#33624a', '#54875a', '#8bb86c'].map(hex);

function bayang(k, cx, cy, rx, ry) {
  k.isi(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => {
    const i = y * LEBAR + x;
    if (!k.a[i] || ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) return null;
    return kali([k.rgb[i * 3], k.rgb[i * 3 + 1], k.rgb[i * 3 + 2]], 0.6);
  });
}

function bulat(k, cx, cy, rx, ry, ramp) {
  k.elips(cx, cy, rx, ry, (x, y, dx, dy) => {
    if (dx * dx + dy * dy > 0.8) return TINTA;
    return ramp[
      jepit(Math.floor((0.62 - dx * 0.45 - dy * 0.35) * ramp.length), 0, ramp.length - 1)
    ];
  });
}

/** Guci/pot dengan bibir; (cx, y) titik dasar. */
function guci(k, cx, y, w, t, ramp) {
  bayang(k, cx + 3, y, w * 0.75, 4);
  for (let j = 0; j < t; j++) {
    const f = j / (t - 1);
    const s = Math.round((w / 2) * (0.62 + 0.38 * Math.sin(Math.PI * (0.12 + f * 0.8))));
    for (let i = -s; i <= s; i++) {
      const u = i / s;
      const c =
        Math.abs(i) === s
          ? TINTA
          : ramp[jepit(Math.floor((0.7 - u * 0.5) * ramp.length), 0, ramp.length - 1)];
      k.titik(cx + i, y - t + j, c);
    }
  }
  const b = Math.round(w * 0.36);
  k.kotak(cx - b, y - t - 2, b * 2 + 1, 3, TINTA);
  k.kotak(cx - b + 1, y - t - 2, b * 2 - 1, 2, ramp[ramp.length - 1]);
  k.kotak(cx - b + 3, y - t - 1, b * 2 - 5, 1, ramp[0]);
  k.kotak(cx - Math.round(w * 0.3), y, Math.round(w * 0.6) + 1, 1, TINTA);
}

function bantal(k, cx, cy, warna) {
  bayang(k, cx, cy + 5, 23, 5);
  bulat(k, cx, cy, 21, 6, [kali(warna, 0.6), kali(warna, 0.8), warna, kali(warna, 1.15)]);
  k.kotak(cx - 1, cy - 2, 2, 1, hex('#f0d79a'));
  for (const a of [-1, 1]) k.kotak(cx + a * 20, cy + 2, 1, 4, hex('#f0d79a'));
}

/** Meja teh rendah, teko, cangkir, bantal duduk, dan bonsai. */
export function propFuji(k) {
  bantal(k, 34, 246, hex('#b8434a'));
  bayang(k, 66, 228, 38, 6);
  for (const x of [36, 92]) {
    k.kotak(x, 212, 5, 16, KAYU[1]);
    k.kotak(x, 212, 1, 16, KAYU[3]);
    k.kotak(x, 228, 5, 1, TINTA);
  }
  k.kotak(29, 206, 76, 7, TINTA);
  papanKayu(k, 30, 207, 74, 3, 4);
  k.kotak(30, 206, 74, 1, KAYU[5]);
  k.kotak(30, 210, 74, 2, KAYU[2]);
  // Teko besi
  bulat(k, 60, 200, 8, 6, ['#22323c', '#34505a', '#4f7a80', '#7fb0ad'].map(hex));
  k.kotak(57, 193, 7, 2, hex('#22323c'));
  k.kotak(59, 191, 3, 2, hex('#e0b04c'));
  k.garis(67, 200, 72, 196, hex('#34505a'), 2);
  k.garis(53, 194, 57, 187, hex('#7a5040'));
  k.garis(57, 187, 64, 187, hex('#7a5040'));
  k.garis(64, 187, 67, 194, hex('#7a5040'));
  for (const x of [80, 42]) {
    k.kotak(x, 201, 7, 5, hex('#e9dfcf'));
    k.kotak(x, 201, 7, 1, hex('#8fae62'));
    k.kotak(x + 6, 202, 1, 4, hex('#b5a79c'));
    k.kotak(x + 1, 203, 5, 1, hex('#5b84a8'));
  }
  // Dango
  k.kotak(92, 204, 11, 2, hex('#5b84a8'));
  for (const [i, c] of ['#f0a0b4', '#fbf3e4', '#a8c878'].entries())
    k.kotak(93 + i * 3, 201, 3, 3, hex(c));
  // Bonsai di dudukan
  bonsai(k, 444, 264);
}

function bonsai(k, x, y) {
  bayang(k, x, y, 26, 5);
  k.kotak(x - 22, y - 16, 42, 4, TINTA);
  papanKayu(k, x - 21, y - 16, 40, 3, 3);
  k.kotak(x - 21, y - 16, 40, 1, KAYU[5]);
  for (const dx of [-19, 14]) k.kotak(x + dx, y - 12, 3, 12, KAYU[1]);
  k.kotak(x - 14, y - 24, 27, 8, TINTA);
  k.kotak(x - 13, y - 23, 25, 6, hex('#3f6f8c'));
  k.kotak(x - 13, y - 23, 25, 1, hex('#86b4c8'));
  k.kotak(x - 15, y - 25, 29, 2, hex('#5b90aa'));
  k.garis(x - 2, y - 25, x - 6, y - 32, KAYU[1], 4);
  k.garis(x - 6, y - 32, x + 2, y - 38, KAYU[1], 3);
  k.garis(x - 5, y - 32, x - 12, y - 36, KAYU[1], 2);
  k.garis(x - 6, y - 30, x - 3, y - 25, KAYU[3], 1);
  k.rumpun(
    [
      [x - 14, y - 38, 9, 4.5],
      [x + 4, y - 42, 11, 5.5],
      [x - 6, y - 45, 8, 4],
    ],
    DAUN,
    91,
    { r: 2.6, rapat: 1.3 },
  );
}

/** Payung kertas, lampu andon, dan pot bambu. */
export function propKyoto(k) {
  bayang(k, 52, 252, 40, 7);
  const [cx, cy, r] = [48, 228, 25];
  k.isi(cx - r, cy - r, cx + r + 1, cy + r + 1, (x, y) => {
    const dx = (x - cx) / r;
    const dy = (y - cy) / (r * 0.94);
    const d = Math.hypot(dx, dy);
    if (d > 1) return null;
    if (d > 0.96) return TINTA;
    const sudut = (Math.atan2(dy, dx) / Math.PI) * 10;
    const rusuk = Math.abs(sudut - Math.round(sudut)) < 0.09 / Math.max(0.2, d);
    let c = d > 0.62 && d < 0.8 ? hex('#f3e3c4') : hex('#c23f3c');
    if (d < 0.1) c = hex('#2c2028');
    else if (d < 0.17) c = hex('#e8b65a');
    else if (rusuk) c = kali(c, 0.72);
    return kali(c, 1.08 - (dx + dy) * 0.16);
  });
  k.garis(66, 246, 88, 256, hex('#c9a060'), 2);
  k.garis(66, 247, 88, 257, hex('#7a5533'), 1);
  // Andon
  bayang(k, 20, 214, 13, 4);
  k.kotak(10, 184, 20, 30, TINTA);
  for (let y = 187; y < 210; y++)
    for (let x = 12; x < 28; x++)
      k.titik(x, y, hex(y < 192 ? '#e6cf9c' : y < 204 ? '#fbeac0' : '#f1d59a'));
  for (const x of [11, 19, 28]) k.kotak(x, 185, 1, 28, KAYU[1]);
  for (const y of [186, 198, 210]) k.kotak(11, y, 18, 1, KAYU[1]);
  k.kotak(8, 182, 24, 2, KAYU[2]);
  k.kotak(9, 213, 3, 3, KAYU[1]);
  k.kotak(28, 213, 3, 3, KAYU[1]);
  // Pot bambu
  guci(k, 468, 260, 26, 20, ['#1f2e44', '#304a66', '#4a7090', '#7fa8bc'].map(hex));
  for (const [x, t, m] of [
    [461, 34, -1],
    [466, 44, 0],
    [472, 38, 1],
    [476, 26, 1],
  ]) {
    for (let j = 0; j < t; j++) {
      const c = j % 9 === 0 ? '#35582f' : '#7ea04c';
      k.kotak(x + Math.round((m * j) / 16), 238 - j, 2, 1, hex(c));
      k.titik(x + Math.round((m * j) / 16), 238 - j, hex(j % 9 === 0 ? '#5b7f3c' : '#b3cc74'));
    }
    const a = x + Math.round((m * t) / 16);
    for (const [dx, dy, p] of [
      [-6, 2, 5],
      [2, 0, 7],
      [-7, 11, 6],
      [3, 9, 6],
    ])
      for (let i = 0; i < p; i++)
        k.kotak(
          a + dx + i,
          238 - t + dy + Math.round(Math.abs(i - p / 2) * 0.5),
          1,
          2 - (i % 2),
          DAUN[2 + (i % 2)],
        );
  }
}

/** Guci bugenvil, keranjang lemon, dan topi jerami. */
export function propAmalfi(k) {
  guci(k, 34, 250, 34, 30, ['#7d3a2a', '#a85238', '#cf744c', '#eda06c'].map(hex));
  k.kotak(21, 232, 27, 1, hex('#7d3a2a'));
  k.rumpun(
    [
      [34, 208, 22, 11],
      [20, 216, 9, 6],
      [50, 215, 8, 6],
    ],
    DAUN,
    93,
    { r: 3.4 },
  );
  k.rumpun(
    [
      [30, 204, 15, 8],
      [46, 209, 9, 6],
      [18, 214, 7, 4],
    ],
    ['#8a245f', '#c03a80', '#e8609f', '#ff9cc2'].map(hex),
    94,
    { r: 2.6 },
  );
  // Keranjang
  bayang(k, 84, 252, 22, 5);
  for (const [x, y] of [
    [72, 233],
    [80, 230],
    [88, 230],
    [95, 233],
    [76, 236],
    [84, 234],
    [91, 236],
  ])
    bulat(k, x, y, 5, 4.4, ['#c98d24', '#e8b834', '#f8d94e', '#fff2a0'].map(hex));
  k.kotak(82, 226, 6, 2, DAUN[2]);
  for (let j = 0; j < 14; j++) {
    const s = 17 - Math.floor(j / 4);
    for (let i = -s; i <= s; i++) {
      const anyam = (Math.floor((i + 40) / 3) + Math.floor(j / 2)) % 2;
      k.titik(
        84 + i,
        238 + j,
        Math.abs(i) === s ? TINTA : hex(anyam ? '#c28b52' : i < 0 ? '#e0b074' : '#8f5f38'),
      );
    }
  }
  k.kotak(66, 237, 37, 2, hex('#edc48a'));
  k.kotak(70, 252, 29, 1, TINTA);
  // Dua pot biru
  guci(k, 420, 254, 22, 17, ['#1d4478', '#2f6fae', '#fbf3e4', '#ffffff'].map(hex));
  k.rumpun([[420, 230, 11, 9]], DAUN, 95, { r: 2.6, bintik: ['#fbf3e4', '#ffe28a'].map(hex) });
  guci(k, 452, 262, 28, 22, ['#a07c28', '#d9a83a', '#f5cf5c', '#fff0a8'].map(hex));
  k.rumpun(
    [
      [452, 231, 14, 10],
      [444, 237, 8, 5],
    ],
    DAUN,
    96,
    { r: 3 },
  );
  k.rumpun(
    [
      [449, 227, 9, 5],
      [459, 232, 6, 4],
    ],
    ['#c8482f', '#ea7440', '#ffab6a'].map(hex),
    97,
    { r: 2 },
  );
}

/** Meja kafe, kursi besi, dan tong bunga. */
export function propVenesia(k) {
  const besi = ['#1d1a28', '#38344a', '#66607e'].map(hex);
  bayang(k, 58, 254, 34, 6);
  // Kursi
  for (let i = 0; i < 3; i++) k.garis(14 + i * 6, 212 - i, 13 + i * 6, 236, besi[1]);
  k.garis(10, 208, 30, 206, besi[1], 2);
  k.garis(10, 208, 12, 256, besi[0], 2);
  k.garis(30, 206, 30, 252, besi[0], 2);
  bulat(k, 22, 236, 13, 4, ['#7c2a38', '#a83c48', '#cf5a5c', '#ee8a7c'].map(hex));
  k.garis(20, 240, 20, 258, besi[0], 2);
  k.garis(34, 238, 35, 258, besi[0], 2);
  // Meja bundar
  k.kotak(66, 224, 4, 28, besi[1]);
  k.kotak(66, 224, 1, 28, besi[2]);
  k.garis(67, 248, 52, 256, besi[0], 2);
  k.garis(68, 248, 84, 256, besi[0], 2);
  bulat(k, 68, 222, 27, 6, ['#a99aa0', '#cfc2be', '#eee4da', '#ffffff'].map(hex));
  // Espreso, gelas, roti
  k.elips(56, 219, 7, 2.4, hex('#f8f2e8'));
  k.kotak(53, 213, 7, 5, hex('#ffffff'));
  k.kotak(53, 213, 7, 1, hex('#5a3226'));
  k.kotak(59, 214, 1, 4, hex('#c2b6b8'));
  k.kotak(60, 214, 2, 2, hex('#f8f2e8'));
  k.kotak(73, 206, 7, 7, hex('#d9e6ea'));
  k.kotak(74, 208, 5, 4, hex('#e8743c'));
  k.kotak(74, 208, 2, 4, hex('#ffa45c'));
  k.kotak(76, 213, 1, 5, hex('#d9e6ea'));
  k.kotak(74, 218, 5, 1, hex('#d9e6ea'));
  k.garis(78, 208, 81, 201, hex('#f8f2e8'));
  bulat(k, 85, 219, 5, 3, ['#8f5528', '#c78440', '#eab468', '#ffdc96'].map(hex));
  // Tong bunga
  bayang(k, 442, 260, 24, 5);
  for (let j = 0; j < 22; j++) {
    const s = 15 + Math.round(Math.sin((j / 21) * Math.PI) * 2);
    for (let i = -s; i <= s; i++) {
      const papan = (i + 40) % 7;
      k.titik(
        440 + i,
        238 + j,
        Math.abs(i) === s
          ? TINTA
          : [4, 5, 16, 17].includes(j)
            ? besi[2]
            : KAYU[papan === 0 ? 1 : i < -4 ? 4 : i < 7 ? 3 : 2],
      );
    }
  }
  k.kotak(426, 260, 29, 1, TINTA);
  k.rumpun(
    [
      [440, 230, 19, 9],
      [426, 236, 7, 5],
      [455, 236, 7, 5],
    ],
    DAUN,
    98,
    { r: 3 },
  );
  k.rumpun(
    [
      [434, 226, 9, 5],
      [448, 229, 8, 5],
      [426, 234, 5, 3],
    ],
    ['#a82f48', '#d9485e', '#f58a98', '#ffd0d0'].map(hex),
    99,
    { r: 2.2 },
  );
}
