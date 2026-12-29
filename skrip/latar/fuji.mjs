import {
  Kanvas,
  LEBAR,
  buatAcak,
  derau,
  derauHalus,
  hex,
  jepit,
  pagoda,
  tangga,
  WARNA_PAGODA,
} from './pustaka.mjs';

const SAKURA = ['#8f4a6e', '#c4708f', '#e597ad', '#f6bccb', '#ffe1e6'].map(hex);
const CEMARA = ['#1d3a3c', '#2b5148', '#3f6b52', '#5d8a5c'].map(hex);
const LAMPU = hex('#ffcf73');

function gunung(k) {
  const px = 214;
  const py = 36;
  const dasar = 132;
  const tinggi = (x) => {
    const d = Math.max(0, Math.abs(x - px) - 11);
    const h = (dasar - py) * Math.exp(-d / 68) - (dasar - py) * 0.045;
    const puncak = Math.abs(x - px) < 11 ? Math.round(derauHalus(x / 3, 9) * 3) : 0;
    return dasar - h + puncak + Math.round((derauHalus(x / 5, 4) - 0.5) * 2);
  };
  const batu = ['#34507a', '#456a93', '#5c84aa', '#7aa0c0'].map(hex);
  const salju = ['#9db8dc', '#c6d8ee', '#eaf2fb', '#ffffff'].map(hex);
  k.haze = 0.24;
  k.isi(40, 30, 400, dasar + 1, (x, y) => {
    const t = tinggi(x);
    if (y < t) return null;
    const turun = y - py;
    const sudut = (x - px) / (8 + turun * 0.95);
    const alur = derauHalus(sudut * 9 + 50, 12) * 0.6 + derauHalus(sudut * 23 + 90, 13) * 0.4;
    const garisSalju =
      27 + derauHalus(sudut * 12 + 20, 21) * 26 + derauHalus(sudut * 31 + 7, 22) * 10;
    const terang = jepit(0.62 - sudut * 0.34 + (alur - 0.5) * 0.95, 0, 1);
    if (turun < garisSalju) return tangga(salju, terang * 1.05, x, y, 0.5);
    return tangga(batu, terang * 0.95, x, y, 0.5);
  });
}

function bukit(k, dasar, amp, skala, seed, warna, haze, x0 = 0, x1 = LEBAR) {
  k.haze = haze;
  for (let x = x0; x < x1; x++) {
    const t = Math.round(
      dasar - amp * derauHalus(x / skala, seed) - 3 * derauHalus(x / 4, seed + 1),
    );
    for (let y = t; y < 134; y++) {
      const f = (y - t) / 14 + (derau(x >> 1, y >> 1, seed) - 0.5) * 0.5;
      k.titik(x, y, tangga(warna, 1 - jepit(f, 0, 1), x, y, 0.6));
    }
  }
}

function torii(k, cx, y) {
  const m = hex('#d24a32');
  const t = hex('#f0805a');
  const g = hex('#8c2a2c');
  const h = hex('#2d2b3c');
  k.kotak(cx - 17, y - 27, 35, 2, h);
  k.kotak(cx - 18, y - 28, 2, 2, h);
  k.kotak(cx + 17, y - 28, 2, 2, h);
  k.kotak(cx - 16, y - 25, 33, 2, m);
  k.kotak(cx - 16, y - 25, 33, 1, t);
  k.kotak(cx - 13, y - 19, 27, 2, m);
  k.kotak(cx - 13, y - 18, 27, 1, g);
  k.kotak(cx - 1, y - 23, 3, 4, g);
  for (const dx of [-11, 9]) {
    k.kotak(cx + dx, y - 23, 3, 24, m);
    k.kotak(cx + dx, y - 23, 1, 24, t);
    k.kotak(cx + dx + 2, y - 23, 1, 24, g);
    k.kotak(cx + dx - 1, y - 3, 5, 4, h);
  }
  // Tali shimenawa dan kertas shide
  for (let i = -8; i <= 8; i++) {
    const turun = Math.round((1 - (i / 8) ** 2) * 2);
    k.kotak(cx + i, y - 16 + turun, 1, 2, hex(i % 3 ? '#e9cf94' : '#b98f52'));
  }
  for (const i of [-5, 0, 5]) {
    k.kotak(cx + i, y - 13, 2, 2, hex('#ffffff'));
    k.kotak(cx + i + 1, y - 11, 2, 2, hex('#e6e2ee'));
  }
}

function dahan(k, titik, tebal) {
  const g = hex('#3b2433');
  const t = hex('#6d4550');
  for (let i = 0; i < titik.length - 1; i++) {
    const [x0, y0] = titik[i];
    const [x1, y1] = titik[i + 1];
    const w = Math.max(1, tebal * (1 - i / titik.length));
    k.garis(x0, y0, x1, y1, g, w);
    if (w > 1.5) k.garis(x0, y0 - w / 2, x1, y1 - w / 2, t, 1);
  }
}

/** Lentera batu ishidoro; (cx, y) titik dasar. */
function ishidoro(k, cx, y) {
  const b = ['#4a5060', '#6f7684', '#979ca4', '#c4c6c4'].map(hex);
  const baris = (dy, s, t) => {
    for (let j = 0; j < t; j++)
      for (let i = -s; i <= s; i++) {
        const lumut = derau(cx + i, y - dy + j, 61) > 0.84;
        const n = j === 0 ? 3 : i < -s * 0.3 ? 2 : i > s * 0.4 ? 0 : 1;
        k.titik(cx + i, y - dy + j, lumut ? hex('#6b8a5c') : b[n]);
      }
  };
  baris(4, 6, 4);
  baris(15, 2, 11);
  baris(18, 6, 3);
  baris(25, 4, 7);
  k.kotak(cx - 2, y - 24, 5, 5, hex('#4a4650'), LAMPU, 1);
  k.kotak(cx, y - 24, 1, 5, b[0]);
  baris(27, 8, 2);
  baris(29, 6, 2);
  baris(31, 3, 2);
  baris(34, 1, 3);
  for (const a of [-1, 1]) k.titik(cx + a * 9, y - 28, b[2]);
  k.lampu(cx, y - 22, 30, LAMPU, 0.5);
}

/** Dermaga kayu kecil di atas danau. */
function dermaga(k, x0, x1, y) {
  for (let x = x0 + 3; x < x1; x += 11) {
    k.kotak(x, y - 4, 2, 14, hex('#4a3038'));
    k.kotak(x, y - 4, 1, 14, hex('#8a6050'));
    k.kotak(x, y - 5, 2, 1, hex('#c9a27a'));
  }
  for (let x = x0; x < x1; x++) {
    k.titik(x, y, hex(x % 5 === 4 ? '#7a5344' : '#cfa57a'));
    k.titik(x, y + 1, hex(x % 5 === 4 ? '#5a3a38' : '#a87c5c'));
    k.titik(x, y + 2, hex('#4a3038'));
  }
}

export function gambarFuji() {
  const k = new Kanvas();
  gunung(k);
  bukit(k, 128, 13, 30, 31, ['#3b6482', '#4d7b93', '#6a98a6'].map(hex), 0.42);
  bukit(k, 131, 9, 17, 41, ['#2c5560', '#3d6c68', '#578570'].map(hex), 0.2);

  // Desa di tepi seberang
  const acak = buatAcak(5);
  k.haze = 0.14;
  for (let x = 96; x < 292; x += 7 + Math.floor(acak() * 9)) {
    const w = 6 + Math.floor(acak() * 6);
    const h = 3 + Math.floor(acak() * 3);
    const y = 132 - h;
    k.kotak(x, y, w, h, hex('#e8d8c0'));
    k.kotak(x - 1, y - 2, w + 2, 2, hex('#54607a'));
    k.kotak(x, y - 3, w, 1, hex('#7587a0'));
    k.titik(x + 1 + Math.floor(acak() * (w - 2)), y + 1, hex('#6a5a5a'), LAMPU);
    k.titik(x + 1 + Math.floor(acak() * (w - 2)), y + 1, hex('#6a5a5a'), LAMPU);
  }
  k.rumpun(
    Array.from({ length: 24 }, (_, i) => [88 + i * 9, 131, 5, 2.5]),
    SAKURA.slice(1, 4),
    77,
    { r: 2 },
  );

  // Danau (diisi pantulan saat render)
  k.haze = 0;
  k.kotak(0, 133, LEBAR, 70, hex('#4c86a8'));
  k.haze = 0.01;
  torii(k, 128, 151);

  // Bukit pagoda kanan
  k.mode = 1;
  k.haze = 0.04;
  const tebing = (x) => 170 - 32 * jepit((x - 268) / 46, 0, 1) ** 0.7 - derauHalus(x / 6, 8) * 4;
  k.isi(262, 118, LEBAR, 200, (x, y) => {
    const t = tebing(x);
    if (y < t) return null;
    return tangga(CEMARA, 0.9 - (y - t) / 26 + (derau(x >> 1, y >> 1, 3) - 0.5) * 0.4, x, y, 0.6);
  });
  k.haze = 0.05;
  for (const [x, y, s] of [
    [296, 146, 10],
    [388, 138, 15],
    [402, 142, 13],
    [434, 140, 18],
    [462, 140, 16],
  ]) {
    for (let j = 0; j < s * 2.4; j++) {
      const w = ((j % 6) * 0.5 + j * 0.28) * (s / 14);
      for (let dx = -Math.round(w); dx <= w; dx++)
        k.titik(
          x + dx,
          y - s * 2.4 + j,
          CEMARA[jepit(Math.round(1.6 - dx / 3 - (j % 6) / 3), 0, 3)],
        );
    }
  }
  k.haze = 0.02;
  pagoda(k, 342, 142, WARNA_PAGODA, { lebar: 50, badan: 10, atap: 8, nyala: LAMPU });
  k.kotak(322, 142, 41, 4, hex('#b7aea6'));
  k.kotak(322, 142, 41, 1, hex('#e2dbd0'));
  k.kotak(318, 146, 49, 3, hex('#8d8790'));
  k.lampu(342, 130, 42, LAMPU, 0.3);
  k.lampu(342, 85, 34, LAMPU, 0.16);

  k.haze = 0;
  k.mode = 3;
  k.rumpun(
    [
      [292, 160, 16, 9],
      [312, 154, 15, 9],
      [374, 152, 17, 10],
      [398, 156, 20, 13],
      [430, 154, 22, 14],
      [462, 152, 24, 16],
      [340, 162, 24, 9],
    ],
    SAKURA,
    19,
    { r: 4 },
  );
  k.mode = 1;
  // Pohon kiri bawah
  k.isi(0, 150, 150, 203, (x, y) => {
    const t = 158 + x * 0.2 + Math.max(0, x - 70) ** 1.4 * 0.09 + derauHalus(x / 5, 6) * 4;
    if (y < t) return null;
    return tangga(CEMARA, 0.7 - (y - 160) / 40 + derau(x >> 1, y >> 1, 9) * 0.3, x, y);
  });
  k.garis(34, 190, 40, 120, hex('#3b2433'), 5);
  k.garis(40, 135, 64, 116, hex('#3b2433'), 3);
  k.garis(39, 130, 16, 108, hex('#3b2433'), 3);
  for (let y = 134; y < 190; y++) {
    const x = 34 + ((190 - y) / 70) * 6;
    k.titik(x - 2, y, hex('#80525a'));
    if (derau(y, 1, 66) > 0.55) k.titik(x - 1 + (y % 2), y, hex('#5d3a48'));
  }
  k.mode = 3;
  k.rumpun(
    [
      [14, 118, 24, 18],
      [44, 104, 26, 18],
      [70, 116, 22, 14],
      [30, 134, 26, 12],
      [60, 134, 16, 8],
    ],
    SAKURA,
    23,
    { r: 5 },
  );
  k.mode = 1;
  k.mode = 3;
  k.rumpun(
    [
      [10, 170, 18, 9],
      [44, 172, 20, 8],
      [78, 176, 20, 8],
      [104, 182, 16, 7],
    ],
    SAKURA.slice(0, 4),
    29,
    { r: 4 },
  );
  k.mode = 1;
  dermaga(k, 96, 146, 164);
  ishidoro(k, 88, 174);
  // Dahan dari atas
  dahan(
    k,
    [
      [-4, 22],
      [30, 27],
      [66, 22],
      [104, 30],
      [140, 27],
      [168, 35],
    ],
    6,
  );
  dahan(
    k,
    [
      [60, 23],
      [84, 40],
      [104, 48],
      [120, 60],
    ],
    3,
  );
  dahan(
    k,
    [
      [104, 30],
      [126, 15],
      [158, 12],
    ],
    2,
  );
  k.mode = 3;
  k.rumpun(
    [
      [10, 20, 22, 14],
      [40, 14, 22, 12],
      [72, 14, 20, 11],
      [60, 32, 12, 7],
      [92, 40, 13, 8],
      [108, 24, 15, 8],
      [116, 54, 9, 7],
      [138, 15, 14, 7],
      [146, 29, 12, 6],
      [166, 35, 8, 5],
      [160, 11, 9, 4],
    ],
    SAKURA,
    31,
    { r: 4 },
  );
  k.mode = 1;
  dahan(
    k,
    [
      [484, 12],
      [446, 20],
      [414, 16],
      [386, 26],
    ],
    5,
  );
  k.mode = 3;
  k.rumpun(
    [
      [470, 14, 20, 14],
      [440, 18, 18, 11],
      [414, 14, 15, 8],
      [390, 25, 11, 6],
      [452, 36, 13, 8],
    ],
    SAKURA,
    37,
    { r: 4 },
  );
  k.mode = 1;

  const danau = (x, y) => {
    const i = y * LEBAR + x;
    return (
      y >= 133 &&
      Math.abs(k.rgb[i * 3] - 76) < 1 &&
      Math.abs(k.rgb[i * 3 + 1] - 134) < 1 &&
      Math.abs(k.rgb[i * 3 + 2] - 168) < 1
    );
  };
  return {
    kanvas: k,
    opsi: {
      horison: 130,
      air: {
        y0: 133,
        y1: 203,
        topeng: danau,
        garis: () => 133,
        pampat: 1.55,
        pekat: 0.34,
        warna: {
          pagi: ['#7d92bf', '#a9b3d4', '#fdeadb'],
          siang: ['#2c6f9f', '#4a9bc4', '#d6f2f8'],
          sore: ['#6a3f74', '#b9627a', '#ffce8e'],
          malam: ['#111a40', '#1f2f5e', '#6f86b8'],
        },
      },
    },
  };
}
