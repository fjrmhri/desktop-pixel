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
  pagoda,
  tangga,
  WARNA_PAGODA,
} from './pustaka.mjs';
import { mejaKyoto } from './meja.mjs';
import { sudutKyoto } from './sudut.mjs';
import { POLA, kanvasDepan, karpet, lampion, lantaiPapan, perabot, propKyoto } from './depan.mjs';

const VX = 240;
const VY = 126;
const A = 150;
const TANAH = 44;
const HANGAT = hex('#ffc766');
const MAPEL = ['#6e2233', '#a93a34', '#d65f35', '#f08e43', '#ffc469'].map(hex);

const KAYU = ['#251a26', '#3d2830', '#57383a', '#754d45', '#96684f'].map(hex);
const NOREN = ['#2f5d8c', '#b23a3f', '#3f6b52', '#7a4b86', '#c77b34', '#28476b'].map(hex);

function rumah(k, sisi, u0, u1, gaya) {
  const { atas, plester, noren, menyala, sudare } = gaya;
  const teduh = sisi === 1 ? 0.82 : 1;
  const z0 = u0 / A;
  const z1 = u1 / A;
  const p = u1 - u0;
  const b = { vx: VX, vy: VY, sisi, z0, z1 };
  const warna = (c) => kali(c, teduh);
  const kabut = (z) => jepit((z - 1) * 0.075, 0, 0.4);

  // Dinding lantai atas
  k.bidang({ ...b, a0: A, a1: A, h0: atas, h1: -2 }, (z, s, h) => {
    k.haze = kabut(z);
    const u = z * A - u0;
    const kasar = z > 2.6;
    if (u < 3 || u > p - 3 || h < atas + 4 || h > -6) return warna(KAYU[1]);
    if (u > 7 && u < p - 7 && h > atas + 11 && h < -11) {
      if (u < 9 || u > p - 9 || h < atas + 13 || h > -13) return warna(KAYU[2]);
      // Kerai bambu sudare setengah turun
      if (sudare && h < atas + 13 + (-13 - atas - 13) * 0.55) {
        const tali = Math.abs(((u - 9) % 14) - 7) < 0.8;
        return warna(hex(tali ? '#6b4a34' : Math.floor(h * 1.2) % 2 ? '#c2a062' : '#9a7a48'));
      }
      const jeruji = kasar ? Math.floor(u / 8) % 2 === 0 : u % 5 < 2;
      if (jeruji) return warna(KAYU[1]);
      return [warna(hex('#cdb48c')), HANGAT, menyala ? 0.92 : 0.12];
    }
    if (Math.abs(h - (atas + 8)) < 1) return warna(KAYU[2]);
    return warna(
      derau(Math.floor(u / 3), Math.floor(h / 2), 3) > 0.85 ? kali(plester, 0.92) : plester,
    );
  });
  // Dinding lantai bawah
  k.bidang({ ...b, a0: A, a1: A, h0: -2, h1: TANAH }, (z, s, h) => {
    k.haze = kabut(z);
    const u = z * A - u0;
    const kasar = z > 2.6;
    if (u < 3 || u > p - 3) return warna(KAYU[1]);
    if (h > TANAH - 5) return warna(hex('#6d6670'));
    const pintu = u > p * 0.36 && u < p * 0.72;
    if (pintu && h < 20) {
      const lipat = Math.floor((u - p * 0.36) / 6);
      if (h > 17 && (u - p * 0.36) % 6 < 1) return [warna(hex('#e8c58a')), HANGAT, 0.95];
      const lambang = Math.abs(h - 12) < 2.6 && Math.abs(u - p * 0.54) < 4;
      return [
        warna(lambang ? hex('#f2e6cf') : kali(noren, lipat % 2 ? 0.88 : 1)),
        campur(noren, HANGAT, 0.35),
        0.45,
      ];
    }
    if (h < 6) return warna(KAYU[1]);
    if (pintu) {
      if (u < p * 0.36 + 2 || Math.abs(u - p * 0.54) < 1) return warna(KAYU[1]);
      return [warna(hex('#e8c58a')), HANGAT, 0.95];
    }
    // Pagar lengkung inuyarai dari bambu
    if (h > 28) {
      if (h < 29.5) return warna(hex('#d8bc80'));
      if (Math.abs(h - 34) < 0.7) return warna(KAYU[1]);
      return warna(hex(kasar || Math.floor(u) % 3 ? '#a88a54' : '#6f5836'));
    }
    if (kasar ? Math.floor(u / 7) % 2 === 0 : u % 4 < 2) return warna(KAYU[2]);
    return [warna(hex('#b8935f')), HANGAT, 0.7];
  });
  // Atap tengah (genting terlihat dari atas)
  k.bidang({ ...b, a0: A, a1: A * 0.83, h0: -6, h1: 5 }, (z, s) => {
    k.haze = kabut(z);
    const u = z * A;
    if (s > 0.92) return warna(hex('#8a97a8'));
    const alur = z > 2.4 ? 0.5 : (u % 5) / 5;
    return warna(
      tangga(
        ['#323c50', '#48566c', '#66768c'].map(hex),
        s * 0.5 + (alur > 0.6 ? 0 : 0.4),
        Math.floor(u),
        Math.floor(s * 12),
        0.3,
      ),
    );
  });
  k.bidang({ ...b, a0: A * 0.83, a1: A * 0.83, h0: 5, h1: 8 }, (z) => {
    k.haze = kabut(z);
    return warna((z * A) % 5 < 2 && z < 2.4 ? hex('#5f6d82') : hex('#2b3244'));
  });
  // Atap atas (terlihat dari bawah)
  k.bidang({ ...b, a0: A, a1: A * 0.8, h0: atas, h1: atas + 1 }, (z) => {
    k.haze = kabut(z);
    return warna((z * A) % 8 < 3 && z < 3 ? KAYU[3] : KAYU[0]);
  });
  k.bidang({ ...b, a0: A * 0.8, a1: A * 0.8, h0: atas - 5, h1: atas + 1 }, (z, s) => {
    k.haze = kabut(z);
    if (s < 0.25) return warna(hex('#8a97a8'));
    return warna((z * A) % 6 < 3 && z < 2.6 ? hex('#5f6d82') : hex('#333d52'));
  });
  // Dinding muka yang menonjol di atas tetangga
  k.haze = 0;
}

function lenteraDinding(k, sisi, z, h, merah) {
  const x = VX - (sisi * A * 0.86) / z;
  const y = VY + h / z;
  const w = Math.max(2, Math.round(9 / z));
  const t = Math.max(3, Math.round(13 / z));
  const c = merah ? hex('#de4f3b') : hex('#f7e3bd');
  const n = merah ? hex('#ff7d4d') : hex('#ffe0a0');
  k.haze = jepit((z - 1) * 0.05, 0, 0.3);
  k.kotak(x - w / 2 + 1, y - 1, Math.max(1, w - 2), 1, KAYU[0]);
  k.kotak(x - w / 2, y, w, t, c, n, 1);
  if (w > 4) {
    k.kotak(x - w / 2, y, 1, t, kali(c, 0.8), n, 0.8);
    k.kotak(x + w / 2 - 1, y, 1, t, kali(c, 0.75), n, 0.7);
    for (let j = 2; j < t; j += 3) k.kotak(x - w / 2, y + j, w, 1, kali(c, 0.85), n, 0.8);
  }
  k.kotak(x - w / 2 + 1, y + t, Math.max(1, w - 2), 1, KAYU[0]);
  k.lampu(x, y + t / 2, 30 / z + 5, merah ? hex('#ff8a4a') : HANGAT, 0.42);
}

export function gambarKyoto() {
  const k = new Kanvas();
  // Bukit musim gugur di kejauhan
  for (const [dasar, amp, skala, seed, warna, haze] of [
    [104, 26, 46, 3, ['#5c6f92', '#7488a6', '#8fa3b8'], 0.45],
    [116, 22, 26, 8, ['#7a4a5a', '#a4604f', '#c98553'], 0.3],
  ]) {
    k.haze = haze;
    const w = warna.map(hex);
    for (let x = 0; x < LEBAR; x++) {
      const t = Math.round(
        dasar - amp * derauHalus(x / skala, seed) - 4 * derauHalus(x / 5, seed + 1),
      );
      for (let y = t; y < 140; y++)
        k.titik(
          x,
          y,
          tangga(w, 1 - (y - t) / 24 + (derau(x >> 1, y >> 1, seed) - 0.5) * 0.6, x, y, 0.6),
        );
    }
  }
  k.haze = 0.16;
  k.rumpun(
    [
      [176, 116, 18, 11],
      [204, 120, 16, 10],
      [276, 120, 16, 10],
      [304, 114, 20, 12],
      [150, 108, 16, 10],
      [332, 106, 16, 11],
    ],
    MAPEL,
    41,
    { r: 3 },
  );

  k.haze = 0.07;
  pagoda(
    k,
    240,
    126,
    { ...WARNA_PAGODA, kayu: hex('#a5402f'), kayuTerang: hex('#d06a44') },
    { lebar: 64, badan: 10, atap: 9, nyala: HANGAT },
  );
  k.lampu(240, 100, 60, HANGAT, 0.3);
  k.kotak(214, 126, 53, 4, hex('#a49c9a'));
  k.kotak(214, 126, 53, 1, hex('#d8d0c6'));
  k.haze = 0.1;
  k.rumpun(
    [
      [208, 128, 11, 6],
      [272, 128, 11, 6],
    ],
    MAPEL,
    43,
    { r: 2.5 },
  );

  // Jalan batu
  k.isi(0, 129, LEBAR, 204, (x, y) => {
    const z = TANAH / (y + 0.5 - VY);
    const a = (x - VX) * z;
    if (Math.abs(a) > A + 2) return null;
    k.haze = jepit((z - 1) * 0.07, 0, 0.35);
    const v = z * 9;
    const iv = Math.floor(v);
    const u = a / 15 + (iv % 2) * 0.5;
    const iu = Math.floor(u);
    const tengah = Math.abs(a) < 45;
    const dasar = tengah ? ['#a59a98', '#b8aca4', '#cbbfb2'] : ['#7d7682', '#8d8589', '#9c9493'];
    if (z < 3 && (u - iu < 0.1 || v - iv < 0.13)) return hex(tengah ? '#7f757a' : '#625b6a');
    return hex(dasar[Math.floor(derau(iu, iv, 6) * 3)]);
  });
  const acak = buatAcak(88);
  for (const sisi of [1, -1]) {
    const batas = [88, 142, 204, 262, 330, 420, 520, 640, 780];
    for (let i = batas.length - 2; i >= 0; i--) {
      rumah(k, sisi, batas[i], batas[i + 1], {
        atas: -[50, 44, 53, 46, 50, 45, 52, 46][(i + (sisi === 1 ? 0 : 3)) % 8],
        plester: [hex('#e3d2b2'), hex('#c9a98a'), hex('#7a5348'), hex('#d8c6b0')][
          Math.floor(acak() * 4)
        ],
        noren: NOREN[(i * 2 + (sisi === 1 ? 0 : 1)) % NOREN.length],
        menyala: acak() < 0.72,
        sudare: i % 2 === (sisi === 1 ? 1 : 0),
      });
      const m = (batas[i] + batas[i + 1]) / 2 / A;
      lenteraDinding(k, sisi, batas[i] / A + 0.09, 10, i % 2 === 0);
      if (i < 5) k.lampu(VX - (sisi * A) / m, VY + 30 / m, 34 / m, HANGAT, 0.3);
    }
  }
  // Pohon mapel di sela rumah dan pot di tepi jalan
  k.haze = 0.05;
  k.rumpun(
    [
      [97, 78, 13, 6],
      [388, 72, 12, 6],
    ],
    MAPEL,
    47,
    { r: 2.6 },
  );
  for (const [sisi, z] of [
    [1, 1.62],
    [-1, 1.48],
    [1, 2.4],
    [-1, 2.2],
  ]) {
    const x = VX - (sisi * A * 0.83) / z;
    const y = VY + (TANAH + 1) / z;
    const p = 9 / z;
    k.haze = jepit((z - 1) * 0.06, 0, 0.3);
    k.kotak(x - p, y - p * 1.3, p * 2, p * 1.3, hex('#3f5a78'));
    k.kotak(x - p, y - p * 1.3, 1, p * 1.3, hex('#7f9cb4'));
    k.kotak(x - p - 1, y - p * 1.3 - 1, p * 2 + 2, 1, hex('#9db4c4'));
    k.rumpun(
      [[x, y - p * 2.6, p * 1.5, p * 1.3]],
      ['#24453c', '#3f6b4a', '#6b9458', '#a3bd6c'].map(hex),
      Math.round(x),
      { r: Math.max(1.2, 2.6 / z) },
    );
  }
  // Lentera batu di gerbang kuil
  for (const x of [207, 273]) {
    k.haze = 0.08;
    k.kotak(x - 1, 124, 3, 7, hex('#8d8790'));
    k.kotak(x - 3, 130, 7, 2, hex('#a49c9a'));
    k.kotak(x - 2, 119, 5, 5, hex('#8d8790'));
    k.kotak(x - 1, 120, 3, 3, hex('#d8c39a'), HANGAT, 1);
    k.kotak(x - 4, 117, 9, 2, hex('#b7aea6'));
    k.kotak(x - 1, 115, 3, 2, hex('#b7aea6'));
    k.lampu(x, 121, 18, HANGAT, 0.4);
  }
  k.haze = 0;

  // Mapel pembingkai
  k.mode = 3;
  k.garis(-2, 40, 44, 26, KAYU[0], 5);
  k.garis(44, 26, 92, 30, KAYU[0], 3);
  k.garis(40, 27, 66, 12, KAYU[0], 2);
  k.garis(80, 29, 118, 20, KAYU[0], 2);
  k.rumpun(
    [
      [8, 30, 24, 16],
      [40, 18, 20, 12],
      [62, 34, 17, 9],
      [84, 20, 17, 10],
      [104, 30, 12, 7],
      [122, 18, 12, 6],
      [22, 52, 14, 8],
    ],
    MAPEL,
    51,
    { r: 4 },
  );
  k.garis(482, 30, 440, 22, KAYU[0], 4);
  k.garis(440, 22, 400, 26, KAYU[0], 2);
  k.rumpun(
    [
      [472, 28, 22, 15],
      [444, 18, 18, 10],
      [418, 26, 14, 8],
      [396, 20, 11, 6],
      [462, 48, 12, 7],
    ],
    MAPEL,
    53,
    { r: 4 },
  );
  return { kanvas: k, opsi: {} };
}

export function depanKyoto() {
  const k = kanvasDepan();
  const G = ['#1f1720', '#33242b', '#4a3336', '#674640', '#8d6350'].map(hex);
  lantaiPapan(k, 201, ['#33222b', '#553834', '#6f4a3e', '#85594a', '#a5755a'].map(hex));
  // Pagar kisi bambu
  k.kotak(0, 178, LEBAR, 22, G[0]);
  for (let x = 0; x < LEBAR; x++) {
    if (x % 5 === 4) continue;
    const c = ['#7a6a45', '#a8925a', '#c9b172', '#8f7c4e'].map(hex)[x % 5];
    k.kotak(x, 177 + (Math.floor(x / 5) % 2), 1, 23, c);
  }
  for (const y of [182, 194]) {
    k.kotak(0, y, LEBAR, 3, G[2]);
    k.kotak(0, y, LEBAR, 1, G[4]);
    for (let x = 10; x < LEBAR; x += 25) k.kotak(x, y - 1, 2, 5, hex('#241826'));
  }
  k.kotak(0, 200, LEBAR, 2, G[0]);
  // Balok atap
  k.kotak(0, 0, LEBAR, 7, G[2]);
  k.kotak(0, 1, LEBAR, 1, G[3]);
  k.kotak(0, 6, LEBAR, 1, G[0]);
  lampion(k.gantung, 100, 14, 15, 22, hex('#f7e3bd'), hex('#cfa978'), hex('#dcbf93'));
  lampion(k.gantung, 384, 14, 15, 22, hex('#f7e3bd'), hex('#cfa978'), hex('#dcbf93'));
  karpet(
    k,
    {
      dasar: hex('#8c3a3f'),
      motif: hex('#e8c58a'),
      tepi: hex('#4f2230'),
      rumbai: hex('#e8c58a'),
    },
    POLA.shippo,
  );
  perabot(k, mejaKyoto, sudutKyoto);
  propKyoto(k);
  return k;
}
