import { derau, hex, kali } from './pustaka.mjs';
import { DAUN, TINTA, bayang, kayu } from './depan.mjs';

const ramp = (...w) => w.map(hex);
const EMAS = ramp('#7d4f22', '#bd8536', '#ecc25c', '#fff0b4');
const BESI = ramp('#1d1a24', '#3b3745', '#78748a');
const PORSELEN = ramp('#a99a9c', '#ddd0c8', '#fbf4e8', '#ffffff');

/** Menggambar sprite kecil dari baris teks; titik berarti kosong. */
function cap(k, x, y, baris, palet) {
  baris.forEach((b, j) =>
    [...b].forEach((c, i) => {
      if (c !== '.') k.titik(x + i, y + j, hex(palet[c]));
    }),
  );
}

/** Bayangan benda di permukaan meja. */
function alas(k, x, y, w) {
  bayang(k, x + w / 2 + 1, y, w / 2 + 2, 1.6);
}

/** Bidang dengan tepi terang di kiri atas dan gelap di kanan bawah. */
function bidang(k, x, y, w, h, warna) {
  kayu(k, x, y, w, h, warna);
  k.kotak(x, y, w, 1, warna[4]);
  k.kotak(x, y, 1, h, warna[3]);
  k.kotak(x, y + h - 1, w, 1, warna[1]);
  k.kotak(x + w - 1, y, 1, h, warna[1]);
}

/** Panel masuk ke dalam: bayangan di kiri atas. */
function cekung(k, x, y, w, h, warna) {
  kayu(k, x, y, w, h, warna);
  k.kotak(x, y, w, 1, warna[0]);
  k.kotak(x, y, 1, h, warna[0]);
  k.kotak(x, y + h - 1, w, 1, warna[4]);
  k.kotak(x + w - 1, y, 1, h, warna[3]);
}

/** Rongga kaki dan dua kabinet; ukurannya sama untuk semua latar. */
function badan(k, warna, rongga) {
  k.isi(206, 174, 270, 212, (x, y) => {
    const papan = (x - 206) % 11 === 0;
    return kali(rongga, y < 179 ? 0.55 : papan ? 0.7 : 1);
  });
  bidang(k, 158, 174, 48, 38, warna);
  bidang(k, 270, 174, 52, 38, warna);
  for (const [x, w] of [
    [158, 48],
    [270, 52],
  ]) {
    k.kotak(x, 174, w, 1, TINTA);
    k.kotak(x, 175, w, 2, warna[0]);
    k.kotak(x, 212, w, 2, TINTA);
  }
  k.kotak(157, 174, 1, 40, TINTA);
  k.kotak(206, 174, 1, 40, TINTA);
  k.kotak(269, 174, 1, 40, TINTA);
  k.kotak(322, 174, 1, 40, TINTA);
}

function sisiPapan(k) {
  k.kotak(154, 166, 1, 7, TINTA);
  k.kotak(325, 166, 1, 7, TINTA);
  k.kotak(155, 173, 170, 1, TINTA);
}

const KOTAK_LACI = [
  [274, 178, 44, 10],
  [274, 189, 44, 10],
  [274, 200, 44, 10],
];

function lilinMeja(k, wadah) {
  alas(k, 180, 168, 8);
  k.kotak(180, 162, 8, 6, wadah[1]);
  k.kotak(180, 162, 2, 6, wadah[2]);
  k.kotak(187, 162, 1, 6, wadah[0]);
  k.kotak(181, 167, 6, 1, wadah[0]);
  k.kotak(180, 161, 8, 1, wadah[3]);
  k.kotak(182, 161, 4, 1, hex('#ffeec4'));
  k.titik(184, 160, hex('#4a2f2a'));
}

function piring(k, x, y, w) {
  alas(k, x, y + 1, w);
  k.kotak(x, y, w, 1, PORSELEN[3]);
  k.kotak(x + 1, y + 1, w - 2, 1, PORSELEN[0]);
}

function radio(k, warna) {
  const [gelap, dasar, terang] = warna;
  alas(k, 338, 172, 21);
  k.kotak(338, 161, 21, 11, TINTA);
  k.kotak(339, 162, 19, 9, dasar);
  k.kotak(339, 162, 19, 1, terang);
  k.kotak(339, 170, 19, 1, gelap);
  k.kotak(341, 164, 8, 6, gelap);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) k.titik(341 + i * 2 + (j % 2), 164 + j * 2, terang);
  k.kotak(351, 164, 6, 2, hex('#ffe2a0'));
  k.titik(354, 164, hex('#c8452f'));
  for (const x of [351, 355]) {
    k.kotak(x, 168, 2, 2, EMAS[2]);
    k.titik(x + 1, 169, EMAS[1]);
  }
  k.kotak(342, 160, 12, 1, gelap);
  k.garis(356, 160, 360, 152, hex('#b8c0c8'));
}

/** Meja kecil dengan satu rak, di sebelah kanan meja kerja. */
function mejaKecil(k, warna, atas = warna) {
  kayu(k, 335, 172, 44, 3, atas);
  k.kotak(335, 172, 44, 1, atas[4]);
  k.kotak(335, 174, 44, 1, atas[1]);
  k.kotak(337, 175, 40, 1, TINTA);
  kayu(k, 337, 176, 40, 4, warna);
  k.kotak(337, 179, 40, 1, warna[0]);
  for (const x of [337, 374]) {
    k.kotak(x, 176, 3, 29, warna[2]);
    k.kotak(x, 176, 1, 29, warna[4]);
    k.kotak(x + 2, 176, 1, 29, warna[0]);
    k.kotak(x, 205, 3, 1, TINTA);
  }
  k.kotak(340, 194, 34, 2, warna[3]);
  k.kotak(340, 194, 34, 1, warna[4]);
  k.kotak(340, 196, 34, 1, warna[0]);
}

function buku(k, x, daftar) {
  for (const [c, h, w = 4] of daftar) {
    const w1 = hex(c);
    k.kotak(x, 194 - h, w, h, w1);
    k.kotak(x, 194 - h, 1, h, kali(w1, 1.25));
    k.kotak(x + w - 1, 194 - h, 1, h, kali(w1, 0.7));
    k.kotak(x + 1, 196 - h, w - 2, 1, EMAS[2]);
    x += w;
  }
}

const HINOKI = ramp('#5f3a2c', '#95653f', '#c08f5a', '#d9ad72', '#f1d29a');

/** Kayu hinoki terang, pintu geser shoji, dan laci kumiko. */
export function mejaFuji(k) {
  badan(k, HINOKI, hex('#3a242a'));
  // Pintu shoji
  for (const x of [161, 182]) {
    k.kotak(x, 178, 21, 32, HINOKI[1]);
    k.kotak(x, 178, 20, 1, HINOKI[4]);
    k.kotak(x, 178, 1, 32, HINOKI[3]);
    k.isi(x + 2, 180, x + 19, 201, (px, py) => {
      const i = px - x - 2;
      const j = py - 180;
      if (i % 6 === 5 || j % 7 === 6) return HINOKI[1];
      if (j % 7 === 0 || i % 6 === 0) return hex('#dccdb2');
      return hex(j < 7 ? '#f3e7cd' : '#fbf2dc');
    });
    cekung(k, x + 2, 202, 17, 6, HINOKI);
  }
  k.kotak(179, 190, 2, 4, TINTA);
  k.kotak(184, 190, 2, 4, TINTA);
  // Laci; yang tengah berkisi kumiko
  KOTAK_LACI.forEach(([x, y, w, h], i) => {
    k.kotak(x - 1, y - 1, w + 2, h + 1, HINOKI[0]);
    bidang(k, x, y, w, h - 1, HINOKI);
    if (i === 1)
      k.isi(x + 2, y + 1, x + w - 2, y + h - 2, (px, py) => {
        const a = (px - x - 2) % 8;
        const b = py - y - 1;
        const pola = a === 0 || Math.abs(a - 4) === Math.abs(b - 3) || b === 3 || a === 4;
        return pola ? HINOKI[4] : hex('#6b3f30');
      });
    else {
      k.kotak(x + 20, y + 3, 5, 1, TINTA);
      k.kotak(x + 20, y + 4, 1, 2, TINTA);
      k.kotak(x + 24, y + 4, 1, 2, TINTA);
      k.kotak(x + 21, y + 6, 3, 1, TINTA);
      k.titik(x + 20, y + 3, BESI[2]);
    }
  });
  // Papan utuh bertepi alami
  kayu(k, 155, 166, 170, 4, [HINOKI[1], HINOKI[2], HINOKI[3], HINOKI[4], hex('#fbe6b8')]);
  k.kotak(155, 166, 170, 1, hex('#fff0ca'));
  kayu(k, 155, 170, 170, 3, [HINOKI[0], HINOKI[0], HINOKI[1], HINOKI[2], HINOKI[3]]);
  k.kotak(155, 170, 170, 1, HINOKI[4]);
  sisiPapan(k);
  for (let x = 156; x < 324; x++)
    if (derau(x >> 3, 3, 33) > 0.45) k.titik(x, 173, HINOKI[derau(x >> 3, 4, 33) > 0.5 ? 1 : 0]);
  // Lampu andon
  alas(k, 164, 168, 13);
  k.kotak(165, 149, 11, 17, HINOKI[0]);
  k.isi(166, 150, 175, 165, (x, y) =>
    hex(y < 153 ? '#f4d79a' : y < 160 ? '#fff0c4' : x > 172 ? '#efcf92' : '#f9e2ac'),
  );
  k.kotak(170, 150, 1, 15, HINOKI[1]);
  k.kotak(166, 154, 9, 1, HINOKI[1]);
  k.kotak(166, 160, 9, 1, HINOKI[1]);
  k.kotak(164, 148, 13, 1, HINOKI[2]);
  k.kotak(164, 166, 13, 2, HINOKI[0]);
  k.kotak(164, 166, 13, 1, HINOKI[2]);
  lilinMeja(k, ramp('#28486a', '#3f6f98', '#79a8c6', '#c6dfe8'));
  // Burung kertas
  alas(k, 197, 168, 10);
  cap(
    k,
    196,
    161,
    [
      '......w...',
      'w....ww...',
      'ww...wws..',
      '.wwwwwwss.',
      '..swwwwswr',
      '...sswws..',
      '....ss....',
    ],
    { w: '#fff6ea', s: '#e79a9c', r: '#c8452f' },
  );
  // Yunomi teh hijau
  alas(k, 262, 169, 7);
  k.kotak(262, 162, 7, 7, hex('#4f7f9c'));
  k.kotak(262, 162, 2, 7, hex('#8fbccc'));
  k.kotak(268, 162, 1, 7, hex('#2e5270'));
  k.kotak(262, 162, 7, 1, PORSELEN[2]);
  k.kotak(263, 162, 5, 1, hex('#9dbb5e'));
  for (let i = 0; i < 6; i++) k.titik(262 + i, 165 + (i % 2), PORSELEN[2]);
  // Dango dan onigiri
  piring(k, 271, 168, 15);
  cap(k, 272, 162, ['..w...', '.www..', '.wwws.', 'wwwws.', 'wwkkws', 'wskkss'], {
    w: '#fffaf0',
    s: '#d8cfc8',
    k: '#26362f',
  });
  k.kotak(277, 166, 10, 1, HINOKI[1]);
  for (const [i, c] of ['#f0a0b4', '#fbf3e4', '#a8c878'].entries()) {
    k.kotak(278 + i * 3, 165, 3, 3, hex(c));
    k.kotak(280 + i * 3, 165, 1, 3, kali(hex(c), 0.82));
  }
  // Bonsai pinus
  alas(k, 310, 169, 13);
  k.kotak(310, 164, 13, 4, hex('#2c4f70'));
  k.kotak(310, 164, 2, 4, hex('#4d7c9a'));
  k.kotak(311, 168, 11, 1, hex('#1e3650'));
  k.kotak(309, 163, 15, 1, hex('#7ba6bc'));
  k.kotak(312, 162, 9, 1, hex('#5f7f46'));
  k.garis(317, 162, 314, 158, HINOKI[0], 2);
  k.garis(314, 158, 318, 153, HINOKI[0], 2);
  k.garis(315, 158, 310, 155, HINOKI[0]);
  k.garis(318, 153, 322, 151, HINOKI[0]);
  k.rumpun(
    [
      [309, 154, 5, 2.4],
      [322, 151, 5, 2.4],
      [316, 147, 6, 3],
    ],
    DAUN,
    131,
    { r: 1.7, rapat: 1.2 },
  );
  // Meja kecil: radio, maneki-neko, daruma, buku
  mejaKecil(k, HINOKI);
  radio(k, ramp('#7c2f30', '#c44d42', '#ee8b66'));
  alas(k, 365, 172, 9);
  cap(
    k,
    364,
    160,
    [
      '.r.....r.ww',
      '.ww...ww.wp',
      '.wwwwwww.ws',
      '.wkwwwkw.ws',
      '.wwwpwwswws',
      '.wwwwwwswws',
      '..rrrgrrws.',
      '.wwwggwwws.',
      '.wwgggywws.',
      '.wwggyywss.',
      '.wwwwwwws..',
      '.wwswwsws..',
    ],
    {
      w: '#fff8ec',
      s: '#d2c0b8',
      r: '#d0463c',
      k: '#2a1e28',
      p: '#f0a09c',
      g: '#f0c25a',
      y: '#bd8536',
    },
  );
  buku(k, 342, [
    ['#3d6d92', 11],
    ['#c65342', 9],
    ['#e0b04c', 10],
  ]);
  cap(
    k,
    358,
    186,
    [
      '..rrrr..',
      '.rrrrrr.',
      'rrccccrd',
      'rckcckcd',
      'rrcccccd',
      'rrgrrgdd',
      '.rrgrdd.',
      '..dddd..',
    ],
    { r: '#d0463c', d: '#8a2b2f', c: '#fbe8cc', k: '#2a1e28', g: '#f0c25a' },
  );
}

const KEYAKI = ramp('#2a171b', '#4b2924', '#70402f', '#955a3a', '#c08550');
const URUSHI = ramp('#4a1218', '#7a1f22', '#ab322c', '#d2543e', '#f59a70');

function siku(k, x, y, a, b) {
  k.kotak(a > 0 ? x : x - 4, y, 5, 1, BESI[1]);
  k.kotak(x, b > 0 ? y : y - 3, 1, 4, BESI[1]);
  k.titik(x + a, y + b, BESI[1]);
  k.titik(x, y, BESI[2]);
}

/** Lemari tansu berengsel besi dengan papan lak merah bergaris emas. */
export function mejaKyoto(k) {
  badan(k, KEYAKI, hex('#22141c'));
  for (const x of [161, 182]) {
    k.kotak(x, 178, 21, 32, KEYAKI[0]);
    bidang(k, x, 178, 20, 31, KEYAKI);
    cekung(k, x + 3, 182, 14, 23, KEYAKI);
    siku(k, x, 178, 1, 1);
    siku(k, x + 19, 178, -1, 1);
    siku(k, x, 208, 1, -1);
    siku(k, x + 19, 208, -1, -1);
  }
  k.cakram(181.5, 193, 5, BESI[0]);
  k.cakram(181.5, 193, 4, BESI[1]);
  k.kotak(181, 188, 1, 11, TINTA);
  for (const [dx, dy] of [
    [-3, -2],
    [-3, 2],
    [3, -2],
    [3, 2],
  ])
    k.titik(181.5 + dx, 193 + dy, EMAS[2]);
  k.kotak(178, 192, 2, 3, BESI[2]);
  k.kotak(183, 192, 2, 3, BESI[2]);
  for (const [x, y, w, h] of KOTAK_LACI) {
    k.kotak(x - 1, y - 1, w + 2, h + 1, KEYAKI[0]);
    bidang(k, x, y, w, h - 1, KEYAKI);
    siku(k, x, y, 1, 1);
    siku(k, x + w - 1, y, -1, 1);
    siku(k, x, y + h - 2, 1, -1);
    siku(k, x + w - 1, y + h - 2, -1, -1);
    for (const p of [x + 11, x + 27]) {
      k.kotak(p, y + 2, 2, 2, BESI[2]);
      k.kotak(p + 5, y + 2, 2, 2, BESI[2]);
      k.kotak(p, y + 4, 1, 2, BESI[0]);
      k.kotak(p + 6, y + 4, 1, 2, BESI[0]);
      k.kotak(p + 1, y + 6, 5, 1, BESI[0]);
    }
    k.kotak(x + 21, y + 3, 3, 3, EMAS[1]);
    k.titik(x + 22, y + 4, TINTA);
  }
  // Papan lak
  k.isi(155, 166, 325, 170, (x, y) => {
    const kilap = (x + y * 3) % 58;
    return URUSHI[y === 166 ? 4 : kilap < 7 ? 3 : kilap > 9 && kilap < 12 ? 3 : 2];
  });
  k.kotak(155, 170, 170, 1, EMAS[2]);
  k.kotak(155, 171, 170, 2, URUSHI[1]);
  for (let x = 160; x < 322; x += 12) {
    k.kotak(x, 171, 3, 1, EMAS[1]);
    k.titik(x + 1, 172, EMAS[2]);
  }
  for (const x of [155, 319]) k.kotak(x, 170, 6, 3, EMAS[1]);
  sisiPapan(k);
  // Lampu bonbori
  alas(k, 164, 168, 13);
  for (let j = 0; j < 11; j++) {
    const s = 6 - Math.floor(j / 4);
    for (let i = -s; i <= s; i++)
      k.titik(
        170 + i,
        148 + j,
        Math.abs(i) === s || i === 0
          ? URUSHI[1]
          : hex(j < 3 ? '#f6d48e' : i > 2 ? '#f0cd8e' : '#ffefc2'),
      );
  }
  k.kotak(163, 147, 15, 1, URUSHI[3]);
  k.kotak(166, 159, 9, 1, URUSHI[3]);
  k.kotak(170, 160, 1, 6, BESI[0]);
  k.kotak(171, 160, 1, 6, URUSHI[2]);
  k.kotak(165, 166, 11, 2, BESI[0]);
  k.kotak(165, 166, 11, 1, URUSHI[2]);
  lilinMeja(k, ramp('#23212c', '#3e3a49', '#706a80', '#bd8536'));
  // Batu tinta, kuas, dan kertas kaligrafi
  k.kotak(192, 166, 13, 3, hex('#fbf2dc'));
  k.kotak(192, 169, 13, 1, hex('#c9b79a'));
  k.kotak(195, 166, 2, 2, TINTA);
  k.kotak(199, 167, 3, 1, TINTA);
  k.titik(200, 166, TINTA);
  k.kotak(207, 165, 9, 4, BESI[0]);
  k.kotak(208, 165, 7, 1, BESI[2]);
  k.kotak(209, 166, 4, 1, hex('#0f0c16'));
  k.garis(205, 167, 212, 159, hex('#d9ad72'));
  k.garis(203, 169, 205, 167, TINTA);
  // Chawan matcha dan chasen
  alas(k, 261, 169, 9);
  cap(
    k,
    261,
    162,
    ['tttttttt', 'tmMmmmmd', 'ttttttdd', 'tthtttdd', '.thttdd.', '.ttttdd.', '..dddd..'],
    { t: '#6a5a5a', h: '#b9a79a', d: '#3a2e38', m: '#7fa045', M: '#b4cf6a' },
  );
  // Wagashi
  piring(k, 271, 168, 15);
  cap(k, 272, 163, ['..pp..', '.pPPp.', 'pPyPpd', 'ppPpdd', '.dddd.'], {
    p: '#ee93a8',
    P: '#ffc9d2',
    y: '#f0c25a',
    d: '#b85f7c',
  });
  cap(k, 279, 164, ['.ggg..', 'gGggg.', 'gggggd', '.dddd.'], {
    g: '#9cba62',
    G: '#cfe09a',
    d: '#64843e',
  });
  // Ranting momiji di vas tinggi
  alas(k, 313, 169, 8);
  cap(
    k,
    313,
    157,
    [
      '..kk..',
      '..tt..',
      '..tk..',
      '.tttk.',
      'tTttkk',
      'tTttkk',
      'tTgtkk',
      'tgtgkk',
      'tTgtkk',
      '.tttk.',
      '.tttk.',
      '.kkkk.',
    ],
    { k: '#1f2b38', t: '#38566a', T: '#7fa3b0', g: '#ecc25c' },
  );
  k.garis(316, 157, 313, 150, KEYAKI[1]);
  k.garis(313, 150, 307, 147, KEYAKI[1]);
  k.garis(316, 155, 322, 146, KEYAKI[1]);
  k.rumpun(
    [
      [307, 148, 4, 3],
      [314, 149, 4, 3],
      [322, 146, 5, 3.4],
      [319, 152, 3, 2],
    ],
    ramp('#7a1f22', '#b8382c', '#e4643a', '#f9a552'),
    133,
    { r: 1.6, rapat: 0.8 },
  );
  // Meja kecil: radio, kokeshi, gulungan
  mejaKecil(k, KEYAKI, URUSHI);
  radio(k, ramp('#3a2320', '#7a4a36', '#c08550'));
  alas(k, 365, 172, 7);
  cap(
    k,
    365,
    157,
    [
      '..kkkk..',
      '.kkkkkk.',
      'kkkkkkkk',
      'kckkkkck',
      'ccccccck',
      'cekccekc',
      '.crcccc.',
      '..cccc..',
      '.rrRrrd.',
      '.rgggrd.',
      '.rgwgrd.',
      '.rgggrd.',
      '.rrRrrd.',
      '.bbbbbb.',
      '.rrrrdd.',
    ],
    {
      k: '#2a1e28',
      c: '#fbe0c0',
      e: '#2a1e28',
      r: '#c23f3c',
      R: '#e8714a',
      d: '#842a30',
      g: '#f0c25a',
      w: '#fff6e8',
      b: '#33546c',
    },
  );
  for (const [x, y] of [
    [343, 191],
    [350, 191],
    [357, 191],
    [346, 187],
    [353, 187],
    [350, 183],
  ]) {
    k.kotak(x, y - 1, 6, 4, hex('#d8bf94'));
    k.kotak(x + 1, y - 1, 4, 1, hex('#fbeecb'));
    k.kotak(x + 1, y + 2, 4, 1, hex('#a5835c'));
    k.kotak(x + 2, y, 2, 2, URUSHI[2]);
  }
  cap(
    k,
    365,
    185,
    [
      '..tt..',
      '..tt..',
      '.tttt.',
      'tTttttk',
      'tTttttk',
      'tTttttk',
      'ttttkkk',
      '.tttkk.',
      '.kkkkk.',
    ],
    {
      t: '#dcd2c6',
      T: '#ffffff',
      k: '#9a8c90',
    },
  );
}

const KAPUR = ramp('#8d7872', '#bba896', '#dfd0b6', '#f2e7cf', '#fffaea');
const BIRU = ramp('#173f74', '#2b69ab', '#6aa7d4');

/** Ubin mayolika 8×8: kelopak biru dengan inti kuning. */
function mayolika(i, j) {
  const a = i < 4 ? i : 7 - i;
  const b = j < 4 ? j : 7 - j;
  if (a + b === 0) return BIRU[1];
  if (a === 3 && b === 3) return hex('#f2c33c');
  if (a + b === 5) return BIRU[1];
  if (a === b) return BIRU[2];
  if (a + b === 1) return hex('#f2c33c');
  if ((a === 0 && b === 3) || (a === 3 && b === 0)) return BIRU[0];
  return hex('#fbf6e8');
}

const LEMON = {
  y: '#f6d23e',
  Y: '#fff1a0',
  o: '#d29a26',
  h: '#4f8a4c',
  H: '#8fc068',
};

/** Kayu kapur putih berlapis ubin mayolika khas pesisir Amalfi. */
export function mejaAmalfi(k) {
  badan(k, KAPUR, hex('#3b3a4c'));
  k.kotak(161, 177, 42, 34, BIRU[0]);
  k.isi(162, 178, 202, 210, (x, y) => {
    const nat = (x - 162) % 8 === 7 || (y - 178) % 8 === 7;
    const c = mayolika((x - 162) % 8, (y - 178) % 8);
    return kali(c, nat ? 0.86 : 1);
  });
  // Medali lemon di tengah
  k.elips(181.5, 193.5, 12, 11, (x, y, dx, dy) => {
    const d = dx * dx + dy * dy;
    return d > 0.8 ? BIRU[0] : d > 0.64 ? hex('#f2c33c') : hex('#fffaf0');
  });
  cap(
    k,
    174,
    187,
    [
      '..HH....hh....',
      '.HHhh..Hhhh...',
      '..hhhhHhhh....',
      '....hhh.......',
      '..yyyyyo.yyy..',
      '.yYYyyyoyYyyo.',
      '.yYyyyyoyyyyoo',
      '.yyyyyyooyyyo.',
      '..yyyyoo.yoo..',
      '...yoo........',
    ],
    LEMON,
  );
  for (const [x, y, w, h] of KOTAK_LACI) {
    k.kotak(x - 1, y - 1, w + 2, h + 1, KAPUR[0]);
    bidang(k, x, y, w, h - 1, KAPUR);
    k.kotak(x + 2, y + 1, w - 4, 1, BIRU[1]);
    k.kotak(x + 2, y + h - 3, w - 4, 1, BIRU[1]);
    k.kotak(x + 2, y + 1, 1, h - 3, BIRU[1]);
    k.kotak(x + w - 3, y + 1, 1, h - 3, BIRU[1]);
    for (const a of [x + 7, x + 32]) {
      k.kotak(a, y + 4, 5, 1, hex('#4f8a4c'));
      k.kotak(a + 1, y + 3, 3, 3, hex('#f2c33c'));
      k.titik(a + 1, y + 3, hex('#fff1a0'));
    }
    k.cakram(x + 21.5, y + 4, 2, BIRU[0]);
    k.kotak(x + 21, y + 3, 2, 2, BIRU[2]);
  }
  // Papan bertepi ubin
  kayu(k, 155, 166, 170, 3, [KAPUR[2], KAPUR[2], KAPUR[3], KAPUR[4], KAPUR[4]]);
  k.kotak(155, 166, 170, 1, hex('#ffffff'));
  k.isi(155, 169, 325, 173, (x, y) => {
    const a = (x - 155) % 10;
    const b = y - 169;
    if (a === 9) return KAPUR[1];
    const d = Math.abs(a - 4) + Math.abs(b - 1.5);
    return d < 2 ? hex('#f2c33c') : d < 3.4 ? hex('#fbf6e8') : BIRU[1];
  });
  sisiPapan(k);
  // Lampu berkaki keramik
  alas(k, 165, 168, 11);
  for (let j = 0; j < 8; j++) {
    const s = 3 + Math.floor(j / 2.2);
    k.kotak(170 - s, 147 + j, s * 2 + 1, 1, hex(j === 7 ? '#d9a24e' : '#ffe7ac'));
    k.kotak(170 - s, 147 + j, 2, 1, hex('#fff6d8'));
    k.kotak(170 + s - 1, 147 + j, 2, 1, hex('#ecc078'));
  }
  cap(
    k,
    166,
    155,
    [
      '...gg....',
      '...wb....',
      '..wwbb...',
      '.wwbwwb..',
      'wwbybwwb.',
      'wwwbwwbb.',
      'wwbybwwb.',
      '.wwbwwb..',
      '..wwbb...',
      '...bb....',
      '..gggg...',
      '.gGGggg..',
    ],
    { w: '#fffaf0', b: '#2b69ab', y: '#f2c33c', g: '#bd8536', G: '#fff0b4' },
  );
  lilinMeja(k, ramp('#17604f', '#2f9a86', '#7fd0b8', '#d0f0e0'));
  // Lemon dan kartu pos
  k.kotak(208, 165, 9, 4, PORSELEN[2]);
  k.kotak(209, 166, 5, 2, BIRU[2]);
  k.kotak(209, 167, 5, 1, BIRU[1]);
  k.titik(215, 166, hex('#c8452f'));
  k.kotak(208, 169, 9, 1, KAPUR[0]);
  alas(k, 193, 169, 13);
  cap(
    k,
    193,
    161,
    [
      '.....HH.......',
      '..Hhhhhh......',
      '..yyyo........',
      '.yYYyyo.yyyo..',
      '.yYyyyoyYYyyo.',
      'yyyyyyoyyyyyoo',
      '.yyyyoo.yyyoo.',
      '..ooo...ooo...',
    ],
    LEMON,
  );
  // Cangkir espreso
  alas(k, 261, 169, 9);
  k.kotak(260, 168, 11, 1, PORSELEN[3]);
  k.kotak(261, 169, 9, 1, PORSELEN[0]);
  k.kotak(262, 162, 7, 6, PORSELEN[2]);
  k.kotak(262, 162, 1, 6, PORSELEN[3]);
  k.kotak(268, 162, 1, 6, PORSELEN[1]);
  k.kotak(263, 162, 5, 1, hex('#5a3226'));
  k.kotak(262, 164, 7, 1, BIRU[1]);
  k.kotak(262, 166, 7, 1, hex('#f2c33c'));
  k.kotak(269, 163, 2, 1, PORSELEN[2]);
  k.kotak(270, 164, 1, 2, PORSELEN[1]);
  // Kue lemon
  piring(k, 273, 168, 13);
  for (const x of [274, 280])
    cap(k, x, 163, ['.hy..', 'yYYy.', 'YYyyo', 'yyyoo', 'wwwww'], { ...LEMON, w: '#fff6e8' });
  // Pohon lemon kecil
  alas(k, 311, 169, 11);
  k.kotak(311, 161, 12, 2, hex('#f2c33c'));
  k.kotak(311, 161, 12, 1, hex('#fff1a0'));
  k.isi(312, 163, 322, 169, (x, y) => ((x + y) % 4 === 0 ? BIRU[1] : PORSELEN[x > 319 ? 1 : 2]));
  k.kotak(312, 165, 10, 1, BIRU[1]);
  k.kotak(316, 156, 2, 5, hex('#6e4630'));
  k.rumpun([[317, 151, 9, 7]], DAUN, 135, { r: 2.2, rapat: 1.3 });
  for (const [x, y] of [
    [311, 152],
    [317, 147],
    [321, 153],
    [315, 155],
  ]) {
    k.kotak(x, y, 3, 3, hex('#f6d23e'));
    k.titik(x, y, hex('#fff1a0'));
    k.kotak(x + 1, y + 2, 2, 1, hex('#d29a26'));
  }
  // Meja kecil: radio, limoncello, teko moka
  mejaKecil(k, KAPUR);
  k.isi(338, 176, 376, 179, (x, y) => mayolika((x - 338) % 8, y - 175));
  radio(k, ramp('#1c5a62', '#35929a', '#93d6d0'));
  alas(k, 362, 172, 13);
  for (const [x, t] of [
    [362, 13],
    [369, 11],
  ]) {
    const y = 172 - t;
    k.kotak(x + 1, y - 1, 3, 2, hex('#8a5a3c'));
    k.kotak(x + 1, y + 1, 3, 3, hex('#f3d55e'));
    k.kotak(x, y + 4, 6, t - 4, hex('#f1c93a'));
    k.kotak(x, y + 4, 1, t - 4, hex('#fff1a0'));
    k.kotak(x + 5, y + 4, 1, t - 4, hex('#c08c24'));
    k.kotak(x + 1, y + 6, 4, 3, hex('#fffaf0'));
    k.kotak(x + 2, y + 7, 2, 1, hex('#4f8a4c'));
  }
  buku(k, 342, [
    ['#2b69ab', 11],
    ['#f0e2c4', 9],
    ['#d9694a', 10],
    ['#35929a', 8],
  ]);
  cap(
    k,
    361,
    182,
    [
      '...kk....',
      '..smmd...',
      '.ssmmddk.',
      '..smmd..k',
      '..smmd..k',
      '...dd..k.',
      '..smmd...',
      '.ssmmdd..',
      '.ssmmdd..',
      '.ssmmdd..',
      '.sdmmdd..',
      '..dddd...',
    ],
    { k: '#2a2432', s: '#f0f2f2', m: '#b8bfc8', d: '#7a8292' },
  );
}

const KENARI = ramp('#2a1318', '#4c241f', '#713a2a', '#985438', '#c98350');
const MARMER = ramp('#b48f90', '#d9bdb6', '#f0ded4', '#fff6ee');
const DAMASK = ramp('#5a1424', '#8a2234', '#b43a46');

/** Kenari barok berukir emas dengan permukaan marmer Verona. */
export function mejaVenesia(k) {
  badan(k, KENARI, hex('#26161f'));
  // Medali damas berbingkai emas
  bidang(k, 161, 178, 42, 30, KENARI);
  k.isi(164, 180, 200, 206, (x, y) => {
    const dx = Math.min(x - 164, 199 - x);
    const dy = Math.min(y - 180, 205 - y);
    if (dx + dy < 4) return null;
    if (dx + dy === 4 || dx === 0 || dy === 0) return EMAS[x < 182 || y < 184 ? 2 : 1];
    if (dx + dy === 5 || dx === 1 || dy === 1) return DAMASK[0];
    const a = Math.abs(x - 181.5);
    const b = y - 193;
    const pola =
      Math.abs(Math.hypot(a / 1.1, b) - 7) < 0.6 ||
      (a < 1 && Math.abs(b) < 9) ||
      Math.abs(a - 4 - Math.sin(b * 0.7) * 2) < 0.7 ||
      Math.abs(a - 12 - Math.cos(b * 0.6) * 1.6) < 0.7;
    return DAMASK[pola ? 2 : 1];
  });
  cap(
    k,
    177,
    188,
    [
      '....gG....',
      '...gGGg...',
      '.gGggggGg.',
      'gGgGGGggGg',
      '.gGggggGg.',
      '..ggGGgg..',
      '...gggg...',
      '....gg....',
    ],
    {
      g: '#bd8536',
      G: '#fff0b4',
    },
  );
  // Laci cembung dengan gagang ukir
  KOTAK_LACI.forEach(([x, y, w, h], i) => {
    k.kotak(x - 1, y - 1, w + 2, h + 1, KENARI[0]);
    bidang(k, x, y, w, h - 1, KENARI);
    k.kotak(x + 2, y + 2, w - 4, 1, KENARI[4]);
    k.kotak(x + 1, y + 1, w - 2, 1, EMAS[1]);
    k.kotak(x + 1, y + h - 3, w - 2, 1, EMAS[0]);
    if (i < 3)
      cap(
        k,
        x + 15,
        y + 2,
        ['gG....gg....Gg', '.gGg.gGGg.gGg.', '..ggGg..gGgg..', '....gg..gg....'],
        {
          g: '#ecc25c',
          G: '#fff0b4',
        },
      );
  });
  // Ukiran bawah dan kaki cakar emas
  for (const [x, w] of [
    [158, 48],
    [270, 52],
  ]) {
    k.kotak(x, 210, w, 3, TINTA);
    for (let i = 0; i < w; i++) {
      const l = Math.abs(((i + 4) % 12) - 6);
      k.titik(x + i, 209, EMAS[l < 2 ? 2 : 1]);
      if (l < 4) k.titik(x + i, 210, EMAS[l < 1 ? 3 : 0]);
    }
    for (const a of [x, x + w - 6]) {
      k.kotak(a, 208, 6, 5, EMAS[1]);
      k.kotak(a, 208, 4, 1, EMAS[3]);
      k.kotak(a, 209, 1, 4, EMAS[2]);
      k.kotak(a + 2, 211, 1, 2, EMAS[0]);
      k.kotak(a + 4, 211, 1, 2, EMAS[0]);
      k.kotak(a - 1, 213, 8, 1, TINTA);
    }
  }
  // Marmer
  k.isi(155, 166, 325, 170, (x, y) => {
    if (y === 166) return MARMER[3];
    const urat = Math.abs(((x * 0.9 + y * 5 + Math.sin(x * 0.21) * 9) % 37) - 18);
    return MARMER[urat < 0.8 ? 0 : urat < 2 ? 1 : derau(x >> 2, y, 41) > 0.7 ? 3 : 2];
  });
  k.kotak(155, 169, 170, 1, MARMER[1]);
  k.isi(155, 170, 325, 173, (x, y) => {
    const a = (x - 155) % 6;
    if (y === 170) return EMAS[3];
    if (y === 171) return EMAS[a < 4 ? 2 : 0];
    return EMAS[a > 0 && a < 3 ? 1 : 0];
  });
  sisiPapan(k);
  // Lampu kaca Murano
  alas(k, 164, 168, 12);
  for (let j = 0; j < 8; j++) {
    const s = [2, 4, 5, 6, 6, 7, 7, 6][j];
    for (let i = -s; i <= s; i++) {
      const pita = (i + j * 2 + 40) % 5;
      const c =
        i < -s * 0.4 && j < 5 ? '#fff0d0' : pita < 2 ? '#f08a78' : pita < 3 ? '#ffd48a' : '#f8b08c';
      k.titik(170 + i, 147 + j, i === s ? hex('#b84f58') : hex(c));
    }
  }
  k.kotak(165, 155, 11, 1, EMAS[2]);
  cap(
    k,
    167,
    156,
    [
      '..gG..',
      '..gG..',
      '.gGGo.',
      '..gG..',
      '..go..',
      '..gG..',
      '.gGGo.',
      '.gGoo.',
      '..go..',
      '.gGgo.',
      'gGGggo',
      'gggooo',
    ],
    {
      g: '#bd8536',
      G: '#fff0b4',
      o: '#7d4f22',
    },
  );
  lilinMeja(k, ramp('#7d4f22', '#bd8536', '#ecc25c', '#fff0b4'));
  // Tinta dan pena bulu
  k.kotak(191, 167, 14, 2, hex('#f6e6c4'));
  k.kotak(192, 167, 8, 1, hex('#a98a6c'));
  k.kotak(191, 169, 14, 1, MARMER[0]);
  alas(k, 207, 169, 7);
  cap(
    k,
    206,
    154,
    [
      '.......ww.',
      '......wwl.',
      '.....wwl..',
      '....wwwl..',
      '....wwl...',
      '...wwl....',
      '...wl.....',
      '..gw......',
      '.bggb.....',
      '.bbbb.....',
      'bBbbbb....',
      'bBbbbd....',
      'bBbbdd....',
      '.dddd.....',
    ],
    {
      w: '#fff6ee',
      l: '#c9a9b8',
      g: '#ecc25c',
      b: '#3558a0',
      B: '#9cc0ee',
      d: '#1f3468',
    },
  );
  // Cappuccino
  alas(k, 261, 169, 9);
  k.kotak(260, 168, 11, 1, EMAS[2]);
  k.kotak(261, 169, 9, 1, MARMER[0]);
  k.kotak(261, 162, 8, 4, PORSELEN[2]);
  k.kotak(262, 166, 6, 2, PORSELEN[1]);
  k.kotak(261, 162, 1, 4, PORSELEN[3]);
  k.kotak(268, 162, 1, 4, PORSELEN[1]);
  k.kotak(262, 162, 6, 1, hex('#b87a4c'));
  k.kotak(264, 162, 2, 1, hex('#fff6e8'));
  k.kotak(261, 164, 8, 1, DAMASK[2]);
  k.kotak(269, 163, 2, 1, EMAS[2]);
  k.kotak(270, 164, 1, 2, EMAS[1]);
  // Kanoli
  piring(k, 272, 168, 14);
  for (const [x, y] of [
    [272, 165],
    [279, 165],
    [275, 162],
  ])
    cap(k, x, y, ['wccccCw', 'wcCcccw', '.oooow.'], {
      w: '#fff6e8',
      c: '#d99a54',
      C: '#f5c884',
      o: '#96602f',
    });
  // Mawar di vas Murano
  alas(k, 312, 169, 9);
  cap(
    k,
    312,
    158,
    [
      'g.......g',
      '.bBbbbbd.',
      '..bBbbd..',
      '...bbd...',
      '..bBbbd..',
      '.bBbbbbd.',
      '.bBpbpbd.',
      '.bpbpbpd.',
      '..bBbbd..',
      '...ggg...',
      '..ggggg..',
    ],
    { b: '#3f8fb8', B: '#c4ecf4', d: '#235a86', p: '#f0a0b4', g: '#ecc25c' },
  );
  k.rumpun([[317, 153, 9, 5]], DAUN, 137, { r: 2, rapat: 1.2 });
  for (const [x, y] of [
    [309, 151],
    [315, 147],
    [321, 150],
    [314, 154],
    [319, 155],
  ])
    cap(k, x - 1, y - 1, ['.rRr.', 'rRdRr', 'rdRrd', '.rdd.'], {
      r: '#d9485e',
      R: '#ffa0a8',
      d: '#942a44',
    });
  // Meja kecil: radio, topeng, miniatur gondola
  mejaKecil(k, KENARI, [EMAS[0], EMAS[1], MARMER[1], MARMER[2], MARMER[3]]);
  k.kotak(337, 178, 40, 1, EMAS[2]);
  radio(k, ramp('#5a1424', '#8a2234', '#d2606a'));
  alas(k, 364, 172, 11);
  k.kotak(368, 167, 2, 4, EMAS[1]);
  k.kotak(365, 170, 8, 2, EMAS[0]);
  k.kotak(365, 170, 8, 1, EMAS[2]);
  cap(
    k,
    362,
    153,
    [
      '...v..t..v...',
      '..vV.tT..Vv..',
      '..vV.tT.tVv..',
      '...vVtTtVv...',
      '....vtTtv....',
      'g....ggg....g',
      'gg..gGGGg..gg',
      'gwwwwwwwwwwsg',
      'gwkkkwwwkkksg',
      'gwwkkwwwkkwsg',
      '.gwwwwgwwwsg.',
      '..gwsgGgwsg..',
      '...gg.g.gg...',
    ],
    {
      v: '#6a3a86',
      V: '#b07fd0',
      t: '#237a80',
      T: '#70ccc8',
      g: '#ecc25c',
      G: '#fff0b4',
      w: '#fff8ec',
      s: '#d9bdb6',
      k: '#241826',
    },
  );
  buku(k, 341, [
    ['#8a2234', 11, 5],
    ['#2f5a78', 10, 4],
  ]);
  cap(
    k,
    351,
    184,
    [
      '.................s....',
      '..........k.....ss....',
      's........www....sss...',
      'ss.......krk....ss....',
      '.kk......kkk...kk.....',
      '..kkk..rrrrr..kkk.....',
      '...kkkkkkkkkkkkk......',
      '....gkkkkkkkkkg.......',
      '......BBBBBBB.........',
      '....BBBBBBBBBBB.......',
    ],
    { k: '#241826', s: '#d8dce4', w: '#fff6ee', r: '#c23f4c', g: '#ecc25c', B: '#985438' },
  );
}
