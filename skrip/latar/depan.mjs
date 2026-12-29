import { LEBAR, TINGGI, derau, hex, jepit, kali } from './pustaka.mjs';

const KAYU = ['#3d2430', '#5e3a36', '#83523f', '#a86f4b', '#cf9762', '#edc48a'].map(hex);
const TINTA = hex('#241826');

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
