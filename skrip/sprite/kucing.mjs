import { Lembar } from './lukis.mjs';

const L = 36;
const T = 26;
const TINTA = '#2a1420';
const BULU = ['#8e4524', '#b9642c', '#dc8a3c', '#f2ad58', '#ffd08a'];
const JAUH = ['#743820', '#8e4524', '#a95a2a', '#c0702f'];
const KRIM = ['#d9a877', '#f3d3a2', '#fff0d2'];
const LORENG = '#9c4a26';
const HIDUNG = '#e2706c';

function kaki(l, x, y, px, py, jauh) {
  l.kapsul(x, y, px, py - 1.4, 2.1, 1.35, jauh ? JAUH : BULU);
  l.kotak(px - 1, py - 2, 3, 2, jauh ? KRIM[0] : KRIM[2]);
}

function ekor(l, titik, r = 1.6) {
  const n = 16;
  const [a, b, c, d] = titik;
  let lalu = a;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const p = [0, 1].map(
      (k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k],
    );
    const loreng = i === 6 || i === 10 || i === 14;
    l.kapsul(...lalu, ...p, r, r, loreng ? [BULU[0], BULU[1]] : BULU);
    lalu = p;
  }
}

function kepala({ mata = 'buka', telinga = 0, mulut = 0 } = {}) {
  const l = new Lembar(L, T);
  const cx = 27;
  const cy = 10;
  // Telinga
  for (const [x, jauh] of [
    [23, 0],
    [29, 1],
  ])
    for (let j = 0; j < 4; j++) {
      const geser = !jauh && telinga && j < 2 ? -1 : 0;
      for (let i = 0; i <= j; i++)
        l.titik(
          x + i + (jauh ? 1 : 0) + geser - (j > 2 ? 1 : 0),
          2 + j,
          i === 0 ? BULU[3] : i === j && j > 0 ? BULU[1] : '#e59a86',
        );
    }
  l.bola(cx, cy, 5.9, 5.1, BULU, { terang: 0.08 });
  // Loreng dahi
  for (const x of [25, 27, 29]) l.kotak(x, 5, 1, x === 27 ? 3 : 2, LORENG);
  l.kotak(21, 10, 2, 1, LORENG);
  l.kotak(22, 12, 2, 1, LORENG);
  // Moncong
  l.bola(30, 12.4, 3, 2.4, KRIM, { terang: 0.25 });
  l.kotak(31, 11, 2, 1, HIDUNG);
  l.titik(30, 13, mulut ? '#a8404a' : '#a86a4e');
  if (mulut) l.kotak(30, 13, 2, 2, '#c8565a');
  if (mata === 'buka') {
    l.kotak(27, 8, 2, 3, '#1d1420');
    l.titik(27, 8, '#ffffff');
    l.titik(28, 10, '#6fae5e');
    l.kotak(31, 8, 1, 3, '#1d1420');
    l.titik(31, 10, '#6fae5e');
  } else if (mata === 'senang') {
    for (const [x, y] of [
      [26, 10],
      [27, 9],
      [28, 10],
      [31, 9],
      [32, 10],
    ])
      l.titik(x, y, '#1d1420');
  } else {
    l.kotak(26, 10, 3, 1, '#3a1e24');
    l.kotak(31, 10, 2, 1, '#3a1e24');
  }
  l.titik(25, 12, '#f29a80');
  return l;
}

function batang(l, y, panjang = 0) {
  l.bola(15.5 - panjang / 2, 15 + y, 9.6 + panjang, 5.1, BULU);
  l.bola(21.5, 14.2 + y, 5, 5.2, BULU, { terang: 0.03 });
  l.bola(9.8 - panjang, 15.2 + y, 5, 5.1, BULU);
  // Perut dan loreng punggung
  l.isi((x, yy) => {
    const nx = (x - 16) / 8;
    const ny = (yy - 19 - y) / 1.9;
    return nx * nx + ny * ny < 1 ? KRIM[1] : null;
  });
  for (const [x, h] of [
    [8, 3],
    [11, 4],
    [14, 3],
    [17, 4],
    [20, 3],
  ])
    for (let j = 0; j < h; j++)
      if (l.ambil(x, 10 + j + Math.round(y))) l.titik(x + (j > 1 ? 1 : 0), 10 + j + y, LORENG);
}

const EKOR_TEGAK = (s) => [
  [6.5, 13.5],
  [1.5, 13],
  [2.5 + s * 0.6, 6],
  [4.5 + s * 2.4, 2.6 + Math.abs(s) * 0.5],
];

function berdiri({ kakiDepan, kakiBelakang, y = 0, s = 0, ky = 0, kx = 0, wajah }) {
  const l = new Lembar(L, T);
  const [dj, dd] = kakiDepan;
  const [bj, bd] = kakiBelakang;
  kaki(l, 22, 17 + y, 22 + dj[0], 25 - dj[1], true);
  kaki(l, 11, 17 + y, 11 + bj[0], 25 - bj[1], true);
  ekor(
    l,
    EKOR_TEGAK(s).map(([a, b]) => [a, b + y]),
  );
  batang(l, y);
  kaki(l, 20, 17 + y, 19.5 + dd[0], 25 - dd[1], false);
  kaki(l, 9, 17 + y, 8.5 + bd[0], 25 - bd[1], false);
  l.tepi(TINTA);
  return { lembar: l.tumpuk(kepala(wajah).tepi(TINTA), kx, Math.round(ky)) };
}

const DIAM = {
  kakiDepan: [
    [1.5, 0],
    [0.5, 0],
  ],
  kakiBelakang: [
    [1.5, 0],
    [0, 0],
  ],
};

function langkah(p) {
  const a = p * Math.PI * 2;
  return [Math.cos(a) * 3.4, Math.max(0, -Math.sin(a)) * 2.6];
}

function duduk({ s = 0, wajah = {}, jilat = 0, ky = 0 }) {
  const l = new Lembar(L, T);
  ekor(
    l,
    [
      [10, 23.4],
      [4, 24.4],
      [1.6, 21 - s],
      [4.4 + s * 0.8, 17.4 - s * 1.6],
    ],
    1.55,
  );
  l.bola(17.5, 16.2, 5.8, 8, BULU);
  l.bola(14, 20.2, 6.8, 5.2, BULU, { terang: 0.05 });
  l.bola(20.8, 16.6, 2.4, 4.4, KRIM, { terang: 0.2 });
  for (const [x, y] of [
    [12, 13],
    [11, 16],
    [13, 10],
  ])
    l.kotak(x, y, 3, 1, LORENG);
  // Paha
  l.isi((x, y) => {
    const d = Math.hypot((x - 14.5) / 5, (y - 21) / 4);
    return d > 0.88 && d < 1.04 && y < 23 && x > 13 ? BULU[0] : null;
  });
  l.kotak(14, 24, 6, 2, KRIM[2]);
  if (jilat) l.kapsul(20.5, 17, 25.2, 15.2 - jilat * 0.5, 1.7, 1.5, BULU);
  else l.kapsul(21.6, 17, 22, 23.4, 1.7, 1.5, BULU);
  l.kapsul(19.6, 17, 20, 23.4, 1.7, 1.5, BULU);
  l.kotak(19, 24, jilat ? 3 : 5, 2, KRIM[2]);
  if (jilat) l.kotak(25, 13 - jilat, 2, 3, KRIM[2]);
  const naik = new Lembar(L, T).tumpuk(l, 0, -1).tepi(TINTA);
  return { lembar: naik.tumpuk(kepala(wajah).tepi(TINTA), -5, -1 + ky) };
}

function tidur(n) {
  const l = new Lembar(L, T);
  l.bola(16, 20 - n * 0.5, 11.4, 5.6 + n * 0.5, BULU);
  for (const [x, h] of [
    [8, 3],
    [12, 4],
    [16, 3],
  ])
    l.kotak(x, 16 - (n > 0.5 ? 1 : 0), 1, h, LORENG);
  const k = new Lembar(L, T);
  k.tumpuk(kepala({ mata: 'tutup' }), -1, 9);
  l.tepi(TINTA);
  l.tumpuk(k.tepi(TINTA));
  const e = new Lembar(L, T);
  ekor(
    e,
    [
      [6, 19.5],
      [5, 24.4],
      [15, 23.6],
      [21, 22.4],
    ],
    1.5,
  );
  l.tumpuk(e.tepi(TINTA));
  return { lembar: l };
}

function lompat(fase) {
  const l = new Lembar(L, T);
  const [dx, dy, bx, by] = [
    [4, 4, -4, 1],
    [7, 6, -5, 4],
    [5, 2, 0, 4],
  ][fase];
  kaki(l, 22, 16, 22 + dx, 25 - dy, true);
  kaki(l, 10, 17, 10 + bx, 25 - by, true);
  ekor(l, [
    [6.5, 13.5],
    [3, 13],
    [2, 9],
    [1.8 + fase, 5],
  ]);
  batang(l, 0);
  kaki(l, 20, 16, 21 + dx, 25 - Math.max(0, dy - 1.5), false);
  kaki(l, 9, 17, 9 + bx, 25 - Math.max(0, by - 1), false);
  l.tepi(TINTA);
  return { lembar: l.tumpuk(kepala().tepi(TINTA), 0, fase === 2 ? 0 : -1) };
}

export function animasiKucing() {
  const ayun = (i, n) => Math.sin((i / n) * Math.PI * 2);
  const diam = Array.from({ length: 16 }, (_, i) =>
    berdiri({
      ...DIAM,
      s: ayun(i, 16),
      ky: i % 8 > 4 ? 1 : 0,
      wajah: { mata: i === 10 ? 'tutup' : 'buka', telinga: i === 4 || i === 6 ? 1 : 0 },
    }),
  );
  const jalan = Array.from({ length: 8 }, (_, i) => {
    const p = i / 8;
    return berdiri({
      kakiDepan: [langkah(p + 0.5), langkah(p)],
      kakiBelakang: [langkah(p + 0.25), langkah(p + 0.75)],
      y: i % 4 < 2 ? 0 : -0.5,
      ky: i % 4 < 2 ? 0 : -1,
      s: ayun(i, 8) * 0.6,
    });
  });
  const dudukan = [
    ...Array.from({ length: 12 }, (_, i) =>
      duduk({
        s: Math.max(0, ayun(i, 12)),
        wajah: { mata: i === 5 ? 'tutup' : 'buka', telinga: i === 8 ? 1 : 0 },
      }),
    ),
    ...[1, 2, 1, 2, 1, 2].map((jilat) =>
      duduk({ jilat, ky: jilat === 2 ? 1 : 0, wajah: { mata: 'tutup', mulut: jilat === 1 } }),
    ),
  ];
  return {
    diam: { fps: 5, frame: diam },
    jalan: { fps: 10, frame: jalan },
    duduk: { fps: 5, frame: dudukan },
    tidur: { fps: 2, frame: [0, 0.4, 1, 1, 0.6, 0].map(tidur) },
    lompat: { fps: 5, frame: [0, 1, 2].map(lompat) },
    reaksi: {
      fps: 8,
      frame: [0, 1, 2, 3].map((i) =>
        berdiri({
          ...DIAM,
          s: ayun(i, 4),
          ky: i % 2 ? -1 : 0,
          wajah: { mata: 'senang', mulut: i < 2 ? 1 : 0 },
        }),
      ),
    },
  };
}
