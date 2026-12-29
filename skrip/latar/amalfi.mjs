import {
  Kanvas,
  LEBAR,
  buatAcak,
  campur,
  derau,
  derauHalus,
  hex,
  jepit,
  kali,
  tangga,
} from './pustaka.mjs';
import { mejaAmalfi } from './meja.mjs';
import { sudutAmalfi } from './sudut.mjs';
import { POLA, kanvasDepan, karpet, lantaiUbin, perabot, propAmalfi } from './depan.mjs';

const HANGAT = hex('#ffcb70');
const LAUT = 108;
const BATU = ['#5c5560', '#82736e', '#a8937f', '#cfb899', '#eadbbd'].map(hex);
const HIJAU = ['#1f4636', '#33653f', '#54864a', '#86ac58'].map(hex);
const UNGU = ['#7a1f5a', '#b8317a', '#e4569a', '#ff93bd'].map(hex);
const CAT = [
  '#f3b562',
  '#ee8f6c',
  '#f6dfb4',
  '#e8736a',
  '#f7c9b0',
  '#fbeed4',
  '#f0a18c',
  '#eecb74',
  '#d9e0d0',
].map(hex);

function rumah(k, x, y, w, h, warna, acak, { genting = false, haze = 0.03 } = {}) {
  k.haze = haze;
  const samping = Math.max(2, Math.round(w * 0.24));
  const gelap = campur(kali(warna, 0.72), hex('#6a5a8c'), 0.18);
  const muka = w - samping;
  k.kotak(x, y - h, muka, h, warna);
  k.kotak(x + muka, y - h, samping, h, gelap);
  k.kotak(x, y - h, 1, h, campur(warna, hex('#ffffff'), 0.4));
  if (genting) {
    for (let j = 0; j < 3; j++)
      k.kotak(
        x - 1 + j,
        y - h - 1 - j,
        w + 2 - j * 2,
        1,
        hex(j === 0 ? '#a24c3a' : j === 1 ? '#cf6f4c' : '#e8946a'),
      );
  } else {
    k.kotak(x - 1, y - h - 1, w + 2, 2, hex('#fff4e0'));
    k.kotak(x + muka, y - h - 1, samping + 1, 2, hex('#b8a8a8'));
  }
  const kusen = hex('#fff4e0');
  const daun = [hex('#3f7a6a'), hex('#4b77a0'), hex('#7a5040')][Math.floor(acak() * 3)];
  const lantai = Math.max(1, Math.floor((h - 2) / 9));
  const kolom = Math.max(1, Math.floor(muka / 7));
  for (let l = 0; l < lantai; l++)
    for (let c = 0; c < kolom; c++) {
      const wx = Math.round(x + ((c + 0.5) * muka) / kolom) - 1;
      const wy = y - h + 3 + l * 9;
      const nyala = acak() < 0.62 ? HANGAT : null;
      const kaca = hex('#4a5a78');
      if (l === lantai - 1 && acak() < 0.35 && h > 10) {
        k.kotak(wx - 1, wy + 1, 4, y - wy - 1, kusen);
        k.kotak(wx, wy + 2, 2, y - wy - 2, kaca, nyala, 0.95);
        continue;
      }
      k.kotak(wx, wy, 2, 4, kaca, nyala, 0.95);
      if (muka / kolom > 7) {
        k.kotak(wx - 2, wy, 2, 4, daun);
        k.kotak(wx + 2, wy, 2, 4, daun);
      } else k.kotak(wx, wy - 1, 2, 1, kusen);
      k.kotak(wx - 1, wy + 4, 4, 1, kusen);
      if (acak() < 0.2) k.kotak(wx - 1, wy + 3, 4, 1, UNGU[2]);
    }
  if (samping > 3)
    k.kotak(x + muka + Math.floor(samping / 2), y - h + 4, 1, 3, hex('#3f4a68'), HANGAT, 0.8);
}

export function gambarAmalfi() {
  const k = new Kanvas();
  const acak = buatAcak(314);
  // Tanjung jauh
  for (const [x0, x1, t, seed, warna, haze] of [
    [-10, 210, 44, 3, ['#5f7fa8', '#7c9abc', '#9ab4cc'], 0.45],
    [-10, 128, 58, 7, ['#4a6a7c', '#64866f', '#8aa57c'], 0.26],
  ]) {
    k.haze = haze;
    const w = warna.map(hex);
    for (let x = Math.max(0, x0); x < x1; x++) {
      const f = (x - x0) / (x1 - x0);
      const h =
        t * (1 - f) ** 0.8 * (0.75 + derauHalus(x / 18, seed) * 0.5) +
        derauHalus(x / 4, seed + 1) * 3;
      const y0 = Math.round(LAUT - h);
      for (let y = y0; y <= LAUT; y++)
        k.titik(
          x,
          y,
          tangga(
            w,
            0.95 - (y - y0) / 50 + (derauHalus(x / 5 + y / 9, seed + 4) - 0.5) * 0.8,
            x,
            y,
            0.6,
          ),
        );
    }
  }
  k.haze = 0.2;
  for (let i = 0; i < 26; i++) {
    const x = 4 + acak() * 78;
    const y = LAUT - 3 - acak() * (24 - x * 0.2);
    k.kotak(x, y, 3 + acak() * 3, 3, CAT[Math.floor(acak() * CAT.length)]);
    k.titik(x + 1, y + 1, hex('#5a5a70'), HANGAT);
  }
  // Teras kebun lemon di lereng
  for (let b = 0; b < 5; b++)
    for (let x = 0; x < 104 - b * 19; x++) {
      const y = Math.round(LAUT - 5 - b * 8 - derauHalus(x / 9 + b * 7, 25) * 4 + x * 0.05);
      if (!k.a[(y - 3) * LEBAR + x] || derauHalus(x / 14 + b * 3, 26) < 0.3) continue;
      k.titik(x, y, hex('#d3c79a'));
      k.titik(x, y + 1, hex('#5d7a5c'));
      if ((x + b * 2) % 5 < 2) k.titik(x, y - 1, hex('#3f7450'));
      else if (derau(x, b, 27) > 0.82) k.titik(x, y - 1, hex('#f0d050'));
    }
  // Pulau karang (faraglioni)
  k.haze = 0.24;
  for (const [cx, w, h] of [
    [176, 13, 25],
    [194, 9, 17],
    [207, 6, 9],
  ])
    k.isi(cx - w, LAUT - h, cx + w, LAUT + 2, (x, y) => {
      const f = (LAUT + 2 - y) / (h + 2);
      if (Math.abs(x - cx) > w * (1 - f) ** 0.45 * (0.6 + derauHalus(y / 3 + cx, 5) * 0.4))
        return null;
      return tangga(
        ['#6b6a80', '#94878a', '#c4b09c', '#e6d6b8'].map(hex),
        0.75 - (x - cx) / w / 2.2 + (derau(x >> 1, y >> 1, 6) - 0.5) * 0.5,
        x,
        y,
      );
    });

  // Laut
  k.haze = 0;
  k.isi(0, LAUT + 1, LEBAR, 204, () => hex('#010203'));

  // Tebing kanan
  k.mode = 1;
  const tepi = (y) =>
    300 - (y - 30) * 0.42 + derauHalus(y / 7, 11) * 12 - jepit((y - 128) / 20, 0, 1) * 30;
  const puncak = (x) =>
    82 - (x - 268) * 0.62 + derauHalus(x / 12, 12) * 10 + derauHalus(x / 4, 13) * 3;
  k.isi(220, 6, LEBAR, 204, (x, y) => {
    if (x < tepi(y) || y < puncak(x)) return null;
    k.haze = 0.09;
    const kasar = derauHalus(x / 6 + y / 14, 14) * 0.6 + derau(x >> 2, y >> 2, 15) * 0.4;
    if (y - puncak(x) < 8 + derauHalus(x / 5, 16) * 9) return tangga(HIJAU, kasar * 1.1, x, y);
    return tangga(BATU, 0.2 + kasar * 0.85 - jepit((tepi(y) + 6 - x) / 12, 0, 0.3), x, y);
  });
  k.haze = 0.08;
  k.rumpun(
    [
      [372, 32, 18, 6],
      [410, 20, 22, 8],
      [456, 14, 24, 8],
      [330, 54, 12, 6],
      [300, 76, 10, 5],
    ],
    HIJAU,
    61,
    { r: 3 },
  );

  // Rumah bertingkat mengikuti tebing
  const baris = [
    [58, 346, 0.11],
    [70, 326, 0.1],
    [83, 312, 0.09],
    [97, 300, 0.07],
    [112, 290, 0.06],
    [127, 284, 0.04],
    [143, 280, 0.03],
    [159, 268, 0.02],
    [176, 262, 0.01],
  ];
  baris.forEach(([y, xm, haze], b) => {
    let x = xm + acak() * 6;
    while (x < LEBAR + 6) {
      const w = 13 + Math.floor(acak() * 12);
      const h = 12 + Math.floor(acak() * 12);
      const dy = Math.round((acak() - 0.5) * 6 - Math.min(16, (x - xm) * 0.09));
      if (acak() < 0.13) {
        k.haze = haze;
        k.rumpun([[x + 6, y + dy - 5, 8, 7]], HIJAU, 100 + b * 40 + Math.floor(x), { r: 3 });
        x += 11;
        continue;
      }
      rumah(k, Math.round(x), y + dy, w, h, CAT[Math.floor(acak() * CAT.length)], acak, {
        genting: acak() < 0.32,
        haze,
      });
      if (acak() < 0.3)
        k.rumpun(
          [[x + w - 2, y + dy - 1, 6, 3]],
          acak() < 0.4 ? UNGU : HIJAU,
          300 + b * 40 + Math.floor(x),
          { r: 2 },
        );
      x += w + (acak() < 0.2 ? 3 : 0);
    }
    if (b === 3) {
      // Gereja berkubah majolika
      const cx = 338;
      const y0 = 100;
      k.haze = 0.05;
      k.kotak(cx - 15, y0 - 24, 31, 24, hex('#fbeed4'));
      k.kotak(cx + 9, y0 - 24, 7, 24, hex('#c9b8b0'));
      k.kotak(cx - 16, y0 - 25, 33, 2, hex('#ffffff'));
      k.kotak(cx - 10, y0 - 31, 21, 7, hex('#f6dfb4'));
      for (let i = -8; i <= 8; i += 4) k.kotak(cx + i, y0 - 29, 1, 4, hex('#4a5a78'), HANGAT, 0.9);
      k.isi(cx - 11, y0 - 45, cx + 12, y0 - 31, (x, yy) => {
        const f = (y0 - 31 - yy) / 14;
        const s = 11 * Math.sqrt(Math.max(0, 1 - f * f));
        if (Math.abs(x - cx) > s) return null;
        const pola = (Math.floor((x - cx + 40) / 2) + Math.floor(yy / 2)) % 4;
        const c = pola === 0 ? hex('#f3c94e') : pola === 2 ? hex('#3f8f7c') : hex('#5fb58f');
        return x > cx + s * 0.4
          ? kali(c, 0.75)
          : x < cx - s * 0.5
            ? campur(c, hex('#ffffff'), 0.2)
            : c;
      });
      k.kotak(cx - 1, y0 - 49, 3, 4, hex('#fbeed4'));
      k.kotak(cx, y0 - 53, 1, 4, hex('#e8c06a'));
      k.kotak(cx - 3, y0 - 13, 7, 13, hex('#ffffff'));
      k.kotak(cx - 2, y0 - 11, 5, 11, hex('#6a4038'), HANGAT, 0.7);
      k.cakram(cx, y0 - 18, 2, hex('#4a5a78'), HANGAT);
      // Menara lonceng
      k.kotak(cx - 26, y0 - 44, 9, 44, hex('#f6dfb4'));
      k.kotak(cx - 19, y0 - 44, 2, 44, hex('#c2a694'));
      for (const j of [40, 28]) k.kotak(cx - 24, y0 - j, 4, 6, hex('#4a5a78'), HANGAT, 0.9);
      for (const j of [45, 32, 20]) k.kotak(cx - 27, y0 - j, 11, 1, hex('#ffffff'));
      for (let j = 0; j < 6; j++)
        k.kotak(cx - 25 + j / 2, y0 - 46 - j, 7 - j, 1, hex(j % 2 ? '#3f8f7c' : '#5fb58f'));
      k.lampu(cx, y0 - 20, 40, HANGAT, 0.3);
    }
  });
  for (const [x, y] of [
    [300, 120],
    [350, 110],
    [382, 80],
    [330, 145],
    [384, 140],
  ])
    k.lampu(x, y, 34, HANGAT, 0.24);

  // Tali jemuran dan bugenvil menjuntai
  k.haze = 0.05;
  for (const [x0, y0, x1, y1] of [
    [316, 112, 346, 116],
    [392, 92, 424, 88],
    [362, 134, 392, 130],
  ]) {
    const n = x1 - x0;
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * Math.PI) * 2.5;
      k.titik(x0 + i, y, hex('#6a5a60'));
      const kain = Math.floor(i / 5);
      if (i > 2 && i < n - 2 && i % 5 < 3)
        k.kotak(
          x0 + i,
          y + 1,
          1,
          3 + (kain % 2) * 2,
          ['#ffffff', '#6fa8d0', '#f3c94e', '#f0a08c'].map(hex)[kain % 4],
        );
    }
  }
  for (const [x, y, t] of [
    [306, 128, 9],
    [352, 92, 8],
    [408, 118, 10],
    [444, 100, 9],
    [436, 146, 10],
  ])
    k.rumpun(
      [
        [x, y, 7, 3],
        [x + 2, y + t * 0.5, 4, t * 0.5],
      ],
      UNGU,
      500 + x,
      { r: 2 },
    );
  // Dermaga dan perahu
  k.haze = 0.03;
  k.kotak(218, 152, 46, 4, hex('#cdb898'));
  k.kotak(218, 152, 46, 1, hex('#f0e2c4'));
  k.kotak(218, 156, 46, 3, hex('#7d6c66'));
  k.kotak(222, 140, 1, 12, hex('#3a2f40'));
  k.kotak(221, 138, 3, 3, hex('#fff0c0'), HANGAT, 1);
  k.lampu(222, 140, 18, HANGAT, 0.4);
  // Semak depan kiri: bugenvil dan zaitun
  k.mode = 3;
  k.haze = 0;
  k.rumpun(
    [
      [6, 160, 24, 18],
      [34, 172, 20, 10],
      [58, 178, 16, 7],
    ],
    HIJAU,
    71,
    { r: 4 },
  );
  k.rumpun(
    [
      [4, 150, 18, 11],
      [26, 162, 14, 7],
      [46, 172, 10, 5],
    ],
    UNGU,
    73,
    { r: 3 },
  );

  const topeng = (x, y) => {
    const i = (y * LEBAR + x) * 3;
    return k.rgb[i] === 1 && k.rgb[i + 1] === 2 && k.rgb[i + 2] === 3;
  };
  return {
    kanvas: k,
    opsi: {
      horison: LAUT,
      air: {
        y0: LAUT + 1,
        y1: 203,
        topeng,
        garis: () => LAUT + 1,
        pampat: 1.7,
        pekat: 0.6,
        warna: {
          pagi: ['#5f8fbf', '#8fb4d2', '#fff0dc'],
          siang: ['#0f62a8', '#1f8cc4', '#a9ecf0'],
          sore: ['#4d3f86', '#a8587c', '#ffce8e'],
          malam: ['#0d173c', '#18295a', '#7f94cc'],
        },
      },
    },
  };
}

export function depanAmalfi() {
  const k = kanvasDepan();
  lantaiUbin(
    k,
    201,
    ['#b9603f', '#cb7048', '#d98456', '#e59a68'].map(hex),
    hex('#8a4636'),
    hex('#f0b384'),
  );
  // Langkan putih
  k.kotak(0, 172, LEBAR, 5, hex('#fbf3e4'));
  k.kotak(0, 172, LEBAR, 1, hex('#ffffff'));
  k.kotak(0, 176, LEBAR, 1, hex('#b7a9b4'));
  k.kotak(0, 196, LEBAR, 6, hex('#efe4d4'));
  k.kotak(0, 196, LEBAR, 1, hex('#ffffff'));
  k.kotak(0, 201, LEBAR, 1, hex('#8a6a68'));
  for (let x = 3; x < LEBAR; x += 10)
    for (let j = 0; j < 19; j++) {
      const s = [2, 2, 1, 1, 1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 1, 1, 1, 2, 2][j];
      for (let i = -s; i <= s; i++)
        k.titik(
          x + i,
          177 + j,
          i > s - 2 && s > 1 ? hex('#bcaeb8') : i === -s ? hex('#ffffff') : hex('#f1e7d8'),
        );
    }
  // Pergola lemon
  k.kotak(0, 0, LEBAR, 4, hex('#7a5444'));
  k.kotak(0, 0, LEBAR, 1, hex('#a87a5c'));
  for (let x = 10; x < LEBAR; x += 34) {
    k.kotak(x, 0, 5, 9, hex('#8f6650'));
    k.kotak(x, 0, 1, 9, hex('#b98a68'));
    k.kotak(x, 8, 5, 1, hex('#5a3a34'));
  }
  const daun = ['#1f4a34', '#34693c', '#5a9048', '#93bd5a'].map(hex);
  const g = k.gantung;
  g.rumpun(
    [
      [8, 10, 24, 11],
      [42, 7, 22, 8],
      [76, 9, 20, 9],
      [106, 6, 16, 6],
      [20, 24, 14, 8],
      [70, 20, 10, 6],
      [140, 4, 18, 4],
      [470, 10, 22, 11],
      [436, 7, 22, 8],
      [404, 8, 18, 7],
      [374, 5, 16, 5],
      [462, 26, 13, 8],
      [340, 3, 18, 3],
    ],
    daun,
    81,
    { r: 3.4 },
  );
  g.rumpun([[240, 2, 70, 3]], daun, 83, { r: 2.4, rapat: 0.7 });
  for (const [x, y] of [
    [14, 22],
    [30, 15],
    [22, 34],
    [54, 14],
    [70, 27],
    [84, 17],
    [102, 12],
    [126, 8],
    [398, 14],
    [420, 13],
    [444, 15],
    [458, 32],
    [470, 20],
    [368, 10],
  ]) {
    g.kotak(x - 1, y - 3, 3, 7, hex('#f5cf3f'));
    g.kotak(x - 2, y - 2, 5, 5, hex('#f5cf3f'));
    g.kotak(x + 1, y + 1, 2, 2, hex('#d29a2c'));
    g.titik(x, y + 4, hex('#d29a2c'));
    g.kotak(x - 1, y - 2, 1, 2, hex('#fff3a8'));
    g.titik(x, y - 4, hex('#1f4a34'));
  }
  for (const [x, w] of [
    [30, 1],
    [96, 0],
    [404, 0],
    [462, 1],
  ]) {
    // Pot lemon di langkan
    k.kotak(x - 6, 163, 13, 9, hex('#c96a45'));
    k.kotak(x - 7, 162, 15, 2, hex('#ea9566'));
    k.kotak(x - 6, 164, 2, 8, hex('#ea9566'));
    k.rumpun([[x, 153, 10 + w * 3, 9 + w * 2]], daun, x, { r: 2.8 });
    for (const [dx, dy] of [
      [-5, 1],
      [3, -4],
      [5, 4],
      [-1, 5],
    ]) {
      k.kotak(x + dx, 153 + dy, 2, 3, hex('#f5cf3f'));
      k.titik(x + dx, 153 + dy, hex('#fff3a8'));
    }
  }
  // Bugenvil merambat di langkan kanan
  k.rumpun(
    [
      [470, 172, 16, 5],
      [478, 183, 8, 9],
      [446, 173, 9, 3],
    ],
    daun,
    141,
    { r: 2.4 },
  );
  k.rumpun(
    [
      [472, 170, 13, 4],
      [477, 181, 6, 7],
      [447, 172, 6, 2],
    ],
    UNGU,
    143,
    { r: 1.9 },
  );
  karpet(
    k,
    {
      dasar: hex('#2f6f9c'),
      motif: hex('#fbf3e4'),
      tepi: hex('#f0c043'),
      rumbai: hex('#fbf3e4'),
    },
    POLA.mayolika,
  );
  perabot(k, mejaAmalfi, sudutAmalfi);
  propAmalfi(k);
  return k;
}
