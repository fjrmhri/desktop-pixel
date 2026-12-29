import { Kanvas, LEBAR, campur, derau, hex, jepit, kali, tangga } from './pustaka.mjs';
import { karpet, lantaiUbin, perabot } from './depan.mjs';

const VX = 240;
const VY = 118;
const A = 170;
const AIR = 30;
const HANGAT = hex('#ffcb70');
const PUTIH = ['#8f8b9c', '#bdb6b8', '#e2dacd', '#fbf4e4'].map(hex);

const garisAir = (x) => VY + Math.max(9, (AIR * Math.abs(VX - x)) / A);

function palazzo(k, sisi, u0, u1, { atas, warna, daun, lengkung, seed }) {
  const teduh = sisi === 1 ? 1 : 0.8;
  const p = u1 - u0;
  const b = { vx: VX, vy: VY, sisi, z0: u0 / A, z1: u1 / A };
  const n = Math.max(2, Math.round(p / 19));
  const jarak = p / n;
  const lantai = Math.max(2, Math.round((-atas - 2) / 30));
  const tinggiLantai = (-atas - 6) / lantai;
  const w = (c) => kali(c, teduh);
  const batu = hex('#eee2cd');
  k.bidang({ ...b, a0: A, a1: A, h0: atas, h1: AIR }, (z, s, h) => {
    k.haze = jepit((z - 0.9) * 0.12, 0.01, 0.38);
    const u = z * A - u0;
    if (h > AIR - 6)
      return w(
        derau(Math.floor(u / 4), Math.floor(h), seed) > 0.5 ? hex('#4d6458') : hex('#5f7564'),
      );
    if (u < 2.5 || u > p - 2.5) return w(kali(batu, 0.92));
    const iu = Math.floor(u / jarak);
    const du = u - (iu + 0.5) * jarak;
    if (h > -2) {
      // Lantai dasar: pintu air melengkung
      if (h < 0) return w(batu);
      const pintu = iu === Math.floor(n / 2);
      const lebar = pintu ? 6.5 : 4;
      const puncak = pintu ? 5 : 8;
      const jari =
        h < puncak + lebar
          ? Math.sqrt(Math.max(0, lebar * lebar - (puncak + lebar - h) ** 2))
          : lebar;
      const bawah = pintu ? AIR - 5 : 19;
      if (h > puncak && h < bawah && Math.abs(du) < jari)
        return pintu
          ? [w(hex('#4a2f34')), HANGAT, 0.55]
          : [w(hex('#5a5668')), HANGAT, derau(iu, 1, seed) > 0.5 ? 0.85 : 0];
      if (h > puncak - 2 && h < bawah + 1.5 && Math.abs(du) < jari + 2.2) return w(batu);
      if (z < 1.6 && h % 5 < 1) return w(kali(warna, 0.86));
      return w(kali(warna, 0.93));
    }
    if (h < atas + 5) return w(h < atas + 2 ? hex('#b5573f') : batu);
    const y = h - (atas + 6);
    const il = Math.floor(y / tinggiLantai);
    const dy = y - il * tinggiLantai;
    const bawah = tinggiLantai - 5;
    const lebar = 4;
    const puncak = Math.max(4, tinggiLantai * 0.24);
    let jari = lebar;
    if (dy < puncak + 6)
      jari = lengkung
        ? lebar * jepit((dy - puncak) / 6, 0, 1) ** 0.55
        : dy > puncak + 1
          ? lebar
          : 0;
    if (dy > puncak && dy < bawah && Math.abs(du) < jari) {
      if (Math.abs(du) < 0.7) return w(batu);
      const hidup = derau(iu, il, seed + 3) > 0.38;
      return [w(dy < puncak + 9 ? hex('#4f6480') : hex('#3b4a66')), HANGAT, hidup ? 0.95 : 0];
    }
    if (dy > puncak - 2 && dy < bawah + 1 && Math.abs(du) < jari + 1.8) return w(batu);
    if (!lengkung && dy > puncak + 1 && dy < bawah && Math.abs(du) < lebar + 4.5)
      return w(Math.floor(dy) % 3 ? daun : kali(daun, 0.75));
    if (dy > bawah && dy < bawah + 3 && il === lantai - 1)
      return w(dy < bawah + 1.3 ? hex('#fffaf0') : Math.floor(u) % 3 ? kali(batu, 0.7) : batu);
    if (dy > bawah && dy < bawah + 2.4 && Math.abs(du) < lebar + 2 && derau(iu, il, seed) > 0.4)
      return w(
        [hex('#d64a5a'), hex('#5b9a58'), hex('#f08aa0')][
          Math.floor(derau(Math.floor(u), il, 9) * 3)
        ],
      );
    const kelupas = derau(Math.floor(u / 7), Math.floor(h / 6), seed) > 0.9;
    return w(
      kelupas
        ? campur(warna, hex('#c98a6a'), 0.35)
        : derau(Math.floor(u / 2), Math.floor(h), seed) > 0.92
          ? kali(warna, 0.93)
          : warna,
    );
  });
  k.bidang(
    { ...b, a0: A, a1: A * 0.93, h0: atas, h1: atas },
    (z) => ((k.haze = jepit((z - 0.9) * 0.12, 0.01, 0.38)), w(hex('#7a3f38'))),
  );
  k.bidang({ ...b, a0: A * 0.93, a1: A * 0.93, h0: atas - 3, h1: atas }, (z, s) => {
    k.haze = jepit((z - 0.9) * 0.12, 0.01, 0.38);
    return w(s < 0.4 ? hex('#e08a5c') : (z * A) % 5 < 2.5 ? hex('#c5654a') : hex('#96463c'));
  });
}

function kubah(k, cx, dasar, r, t) {
  k.isi(cx - r, dasar - t, cx + r + 1, dasar, (x, y) => {
    const f = (dasar - y) / t;
    const s = r * Math.sqrt(Math.max(0, 1 - f ** 2.1));
    if (Math.abs(x - cx) > s) return null;
    const u = (x - cx) / Math.max(1, s);
    if (Math.abs(Math.sin(Math.asin(jepit(u, -1, 1)) * 4)) < 0.2) return hex('#7d93a8');
    return tangga(
      ['#8398ae', '#a9bccb', '#cddbe3', '#eef5f5'].map(hex),
      0.62 - u * 0.5 + f * 0.2,
      x,
      y,
      0.5,
    );
  });
}

function salute(k) {
  const cx = 240;
  const d = 128;
  k.haze = 0.2;
  // Bangunan rendah di cakrawala
  for (let x = 176; x < 306; x += 9) {
    const h = 6 + Math.floor(derau(x, 1, 4) * 7);
    k.kotak(
      x,
      d - h,
      9,
      h,
      ['#d9a07a', '#e0bf94', '#c98672', '#e6d0b0'].map(hex)[Math.floor(derau(x, 2, 4) * 4)],
    );
    k.kotak(x, d - h - 1, 9, 1, hex('#a85a48'));
    k.kotak(x + 2, d - h + 2, 1, 2, hex('#6a5a68'), HANGAT, 0.9);
    k.kotak(x + 6, d - h + 2, 1, 2, hex('#6a5a68'), HANGAT, 0.7);
  }
  k.haze = 0.12;
  // Kubah belakang
  k.kotak(cx + 17, d - 42, 15, 18, PUTIH[1]);
  kubah(k, cx + 24, d - 42, 8, 10);
  k.kotak(cx + 24, d - 57, 1, 6, PUTIH[2]);
  for (const x of [cx + 34, cx - 30]) {
    k.kotak(x, d - 54, 4, 40, PUTIH[2]);
    k.kotak(x + 3, d - 54, 1, 40, PUTIH[0]);
    k.kotak(x + 1, d - 58, 2, 4, hex('#8398ae'));
    k.titik(x + 1, d - 60, PUTIH[2]);
    k.kotak(x + 1, d - 50, 1, 4, hex('#5a5668'));
  }
  // Tambur dan kubah utama
  k.isi(cx - 18, d - 46, cx + 19, d - 28, (x, y) => {
    const j = y - (d - 46);
    if (j < 2 || j > 15) return PUTIH[3];
    if ((x - cx + 60) % 6 > 3 && j > 4 && j < 13) return [hex('#6b7288'), HANGAT, 0.8];
    return x < cx + 6 ? PUTIH[2] : PUTIH[1];
  });
  kubah(k, cx, d - 46, 18, 25);
  k.kotak(cx - 3, d - 78, 7, 8, PUTIH[2]);
  k.kotak(cx - 1, d - 76, 1, 5, hex('#6b7288'), HANGAT, 0.9);
  k.kotak(cx + 1, d - 76, 1, 5, hex('#6b7288'), HANGAT, 0.9);
  kubah(k, cx, d - 78, 4, 5);
  k.kotak(cx, d - 88, 1, 6, hex('#e8c06a'));
  // Badan gereja
  k.isi(cx - 26, d - 28, cx + 27, d + 1, (x, y) => {
    const j = y - (d - 28);
    const dx = Math.abs(x - cx);
    if (j < 2) return PUTIH[3];
    if (dx > 24) return PUTIH[1];
    if (dx < 9) {
      if (j < 8) return dx < (j - 1) * 1.4 ? PUTIH[3] : PUTIH[1];
      if (dx > 6) return PUTIH[3];
      const j2 = j - 10;
      return j2 > 0 && dx < Math.min(4, 1.5 + j2) ? [hex('#54506a'), HANGAT, 0.85] : PUTIH[2];
    }
    if (dx === 9 || dx === 16 || dx === 17) return PUTIH[3];
    if (j > 8 && j < 16 && ((dx > 11 && dx < 15) || (dx > 18 && dx < 22)))
      return [hex('#6b7288'), HANGAT, 0.7];
    return x < cx ? PUTIH[2] : PUTIH[1];
  });
  for (const dx of [-16, 16])
    for (let i = 0; i < 5; i++)
      k.kotak(cx + dx - i, d - 34 + i, i * 2 + 1, 1, i === 4 ? PUTIH[1] : PUTIH[3]);
  k.lampu(cx, d - 30, 52, HANGAT, 0.3);
}

function gondola(k, x, y, arah) {
  const h = hex('#1d1724');
  const t = hex('#4d4260');
  for (let i = 0; i < 58; i++) {
    const f = i / 57;
    const naik = Math.round(9 * Math.max(0, (Math.abs(f - 0.5) - 0.27) / 0.23) ** 2);
    const px = arah === 1 ? x + i : x + 57 - i;
    k.kotak(px, y - naik, 1, f < 0.04 || f > 0.96 ? 2 : 4, h);
    k.titik(px, y - naik, t);
  }
  const u = (i) => (arah === 1 ? x + i : x + 57 - i);
  k.kotak(u(57), y - 14, 2, 6, hex('#d8dde6'));
  k.kotak(u(55), y - 12, 2, 1, hex('#d8dde6'));
  k.kotak(Math.min(u(24), u(36)), y - 3, 13, 3, hex('#b43a44'));
  k.kotak(Math.min(u(24), u(36)), y - 3, 13, 1, hex('#e06a5c'));
  // Penumpang
  for (const [i, c] of [
    [27, '#e8b65a'],
    [32, '#6f9cc4'],
  ]) {
    k.kotak(u(i), y - 9, 3, 3, hex(i === 27 ? '#6a3a30' : '#2a1d28'));
    k.kotak(u(i), y - 6, 3, 3, hex(c));
  }
  // Pendayung
  const g = u(8);
  k.kotak(g - 1, y - 22, 5, 1, hex('#f0d79a'));
  k.kotak(g, y - 23, 3, 1, hex('#f0d79a'));
  k.kotak(g, y - 21, 3, 3, hex('#e6b48f'));
  for (let j = 0; j < 7; j++)
    k.kotak(g - 1, y - 18 + j, 5, 1, j % 2 ? hex('#c8453d') : hex('#f7f0e2'));
  k.kotak(g, y - 11, 3, 7, hex('#2b2838'));
  k.garis(g + 3 * arah, y - 15, g + 17 * arah, y + 5, hex('#8a5f45'));
}

function tiang(k, x, y, t, warna) {
  for (let j = 0; j < t; j++)
    for (let i = 0; i < 4; i++) {
      const c = Math.floor((j + i) / 4) % 2 ? hex('#f7efe0') : warna;
      k.titik(x + i, y - t + j, i === 3 ? kali(c, 0.72) : i === 0 ? c : kali(c, 0.92));
    }
  k.kotak(x, y - t - 2, 4, 2, hex('#e8c06a'));
  k.kotak(x + 1, y - t - 4, 2, 2, hex('#e8c06a'));
}

export function gambarVenesia() {
  const k = new Kanvas();
  salute(k);
  const daun = ['#3f7a5c', '#4a6f8c', '#6a5a48'].map(hex);
  const gedung = {
    1: [
      [64, 118, -96, '#d9785a', 1],
      [118, 176, -84, '#efc27a', 0],
      [176, 232, -98, '#e7a58f', 1],
      [232, 300, -82, '#f1dcb2', 0],
      [300, 380, -92, '#cf6d58', 1],
      [380, 470, -78, '#e9b06a', 0],
      [470, 580, -84, '#e3a090', 0],
    ],
    '-1': [
      [64, 126, -88, '#efb86c', 0],
      [126, 188, -98, '#e58f7c', 1],
      [188, 246, -80, '#f3dfba', 0],
      [246, 318, -94, '#d9785a', 1],
      [318, 400, -80, '#f0c889', 0],
      [400, 490, -88, '#dc9484', 1],
      [490, 600, -78, '#eccf9c', 0],
    ],
  };
  for (const sisi of [1, -1])
    [...gedung[sisi]].reverse().forEach(([u0, u1, atas, warna, lengkung], i) =>
      palazzo(k, sisi, u0, u1, {
        atas,
        warna: hex(warna),
        lengkung: Boolean(lengkung),
        daun: daun[i % 3],
        seed: 20 + i + sisi * 9,
      }),
    );
  // Air
  k.isi(0, VY, LEBAR, 204, (x, y) => (y >= garisAir(x) ? hex('#010203') : null));
  k.haze = 0.01;
  for (const [x, z, c] of [
    [118, 0, '#2f6fae'],
    [134, 0, '#c8453d'],
    [361, 0, '#c8453d'],
    [346, 0, '#2f6fae'],
    [168, 1, '#7a5040'],
    [313, 1, '#7a5040'],
  ]) {
    const y = garisAir(x) + 8;
    if (z) k.kotak(x, y - 18, 2, 18, hex(c));
    else tiang(k, x, y, 30, hex(c));
  }
  k.haze = 0;
  gondola(k, 142, 158, 1);
  gondola(k, 276, 148, -1);
  for (const [x, y] of [
    [96, 118],
    [384, 118],
    [176, 112],
    [305, 112],
  ])
    k.lampu(x, y, 30, HANGAT, 0.3);
  const topeng = (x, y) => {
    const i = (y * LEBAR + x) * 3;
    return k.rgb[i] === 1 && k.rgb[i + 1] === 2 && k.rgb[i + 2] === 3;
  };
  return {
    kanvas: k,
    opsi: {
      horison: 120,
      air: {
        y0: 126,
        y1: 203,
        topeng,
        garis: (x) => garisAir(x),
        pampat: 1.1,
        pekat: 0.42,
        warna: {
          pagi: ['#5f8f9f', '#93b3b8', '#fdeadb'],
          siang: ['#1f7f86', '#3fa39c', '#c9f0e2'],
          sore: ['#5a3a68', '#a9606c', '#ffce8e'],
          malam: ['#0e1838', '#1a2b56', '#7f8fc0'],
        },
      },
    },
  };
}

export function depanVenesia() {
  const k = new Kanvas();
  // Lantai teras kotak-kotak marmer
  lantaiUbin(
    k,
    201,
    ['#d8c3b0', '#e4d2be', '#cdb5a4', '#b9695a'].map(hex),
    hex('#94786f'),
    hex('#f2e5d3'),
  );
  // Langkan batu
  k.kotak(0, 172, LEBAR, 6, hex('#e6dccb'));
  k.kotak(0, 172, LEBAR, 1, hex('#fffaf0'));
  k.kotak(0, 176, LEBAR, 1, hex('#b8aaa4'));
  k.kotak(0, 177, LEBAR, 1, hex('#8d8088'));
  k.kotak(0, 196, LEBAR, 6, hex('#d6c9ba'));
  k.kotak(0, 196, LEBAR, 1, hex('#f4ead9'));
  k.kotak(0, 201, LEBAR, 1, hex('#7d6f78'));
  for (let x = 4; x < LEBAR; x += 9) {
    // Lengkung gotik kecil
    k.kotak(x, 178, 2, 18, hex('#efe5d4'));
    k.kotak(x + 2, 178, 1, 18, hex('#a99c9a'));
    k.kotak(x - 3, 178, 8, 2, hex('#e6dccb'));
    k.kotak(x - 2, 180, 6, 1, hex('#d6c9ba'));
    k.kotak(x - 1, 187, 4, 2, hex('#e6dccb'));
  }
  // Kerai bergaris di atas
  k.kotak(0, 0, LEBAR, 2, hex('#5a2a34'));
  for (let x = 0; x < LEBAR; x += 12) {
    const merah = (x / 12) % 2 === 0;
    const c = hex(merah ? '#b8404a' : '#f4e6d0');
    k.kotak(x, 2, 12, 9, c);
    k.kotak(x, 9, 12, 2, kali(c, 0.84));
    k.kotak(x + 1, 11, 10, 2, kali(c, 0.84));
    k.kotak(x + 3, 13, 6, 1, kali(c, 0.7));
  }
  // Pot geranium di langkan
  for (const x of [24, 66, 110, 392, 418, 458]) {
    k.kotak(x - 8, 167, 17, 5, hex('#b9603f'));
    k.kotak(x - 9, 166, 19, 2, hex('#dd875c'));
    k.rumpun([[x, 162, 10, 5]], ['#2c5a3c', '#457a48', '#6fa257'].map(hex), x, {
      r: 2.4,
      bintik: ['#e0485a', '#f0708a', '#ffb0b8'].map(hex),
    });
    k.rumpun(
      [
        [x - 3, 160, 6, 2.5],
        [x + 5, 161, 4, 2],
      ],
      ['#a82f48', '#d9485e', '#f58a98'].map(hex),
      x + 1,
      { r: 1.6 },
    );
  }
  for (const x of [92, 388]) {
    // Lentera kaca
    k.kotak(x, 13, 1, 8, hex('#2b2433'));
    k.kotak(x - 2, 21, 5, 1, hex('#2b2433'));
    k.kotak(x - 4, 22, 9, 2, hex('#3f3548'));
    k.kotak(x - 4, 24, 9, 11, hex('#f2b7b4'));
    k.kotak(x - 3, 25, 3, 9, hex('#ffe3cf'));
    for (const dx of [-4, 0, 4]) k.kotak(x + dx, 24, 1, 11, hex('#2b2433'));
    k.kotak(x - 3, 35, 7, 2, hex('#3f3548'));
    k.titik(x, 37, hex('#2b2433'));
  }
  karpet(k, {
    dasar: hex('#274b63'),
    motif: hex('#e2b45c'),
    tepi: hex('#173044'),
    rumbai: hex('#e2b45c'),
  });
  perabot(k);
  return k;
}
