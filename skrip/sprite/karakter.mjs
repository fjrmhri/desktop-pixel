import { derauHalus } from '../latar/pustaka.mjs';
import { Lembar, nada } from './lukis.mjs';

const L = 48;
const T = 72;
const TINTA = '#110f1c';
const RAMBUT = ['#15101f', '#221833', '#33244c', '#4a3569', '#6d5290'];
const HOODIE = ['#17203a', '#20304f', '#2d466c', '#3e6189', '#5f8bae'];
const KULIT = ['#8a4a3c', '#b96f52', '#dd9a72', '#f3bf95'];
const TEAL = ['#1c4350', '#2f6d78', '#4c9aa0', '#86cfc8', '#d3f5e8'];
const JOK = ['#2a1428', '#43203b', '#5d2a4b', '#7c3658', '#a64c65', '#d87a78'];
const WOL = ['#8f6844', '#c1966a', '#e6c696', '#fae6c0'];
const BATA = ['#7a3a34', '#a9503f', '#cd6f52', '#e59872'];
const LOGAM = ['#1b1a2b', '#2d2d45', '#474a68', '#747c9a'];
const JEANS = ['#141a33', '#1e294a', '#2b3a63', '#3c5080'];

function kaki(l) {
  // Kaki kursi bintang dan roda
  l.kapsul(24, 59, 24, 65, 1.8, 1.8, LOGAM);
  for (const a of [-1, 1]) {
    l.kapsul(24, 65, 24 + a * 13, 68.4, 1.6, 1.1, LOGAM);
    l.kapsul(24, 65, 24 + a * 6, 69.4, 1.6, 1.1, LOGAM);
    // Celana dan sepatu
    l.kapsul(24 + a * 7, 56, 24 + a * 7.5, 64, 3.2, 2.6, JEANS);
    l.kotak(24 + a * 7.5 - 3.5, 65, 6, 1, JEANS[3]);
    l.kotak(24 + a * 7.5 - 3.5, 66, 7, 2, '#d9dbe6');
    l.kotak(24 + a * 7.5 - 3.5, 68, 7, 1, '#8c90ab');
  }
  for (const x of [10, 17, 24, 31, 38]) {
    const y = x === 24 ? 69 : x === 17 || x === 31 ? 69 : 68;
    l.kotak(x - 2, y, 3, 2, LOGAM[0]);
    l.titik(x - 2, y, LOGAM[2]);
  }
}

function sandaran(l) {
  // Sandaran tangan
  for (const a of [-1, 1]) {
    const x = a < 0 ? 6 : 38;
    l.kotak(a < 0 ? 9 : 37, 49, 2, 9, LOGAM[1]);
    l.kotak(a < 0 ? 9 : 37, 49, 1, 9, LOGAM[2]);
    l.kotak(x, 46, 5, 3, JOK[1]);
    l.kotak(x, 46, 5, 1, JOK[4]);
  }
  const x0 = 11;
  const x1 = 37;
  const y0 = 33;
  const y1 = 60;
  l.isi((x, y, ix, iy) => {
    if (ix < x0 || ix >= x1 || iy < y0 || iy >= y1) return null;
    const pinggang = Math.abs(iy - 49) < 6 ? 0.6 : 0;
    const dx = Math.min(ix - x0 - pinggang, x1 - 1 - ix - pinggang);
    const dy = Math.min(iy - y0, y1 - 1 - iy);
    if (dx < 0 || dx + dy < 4 - (dx > 0 && dy > 0 ? 1 : 0)) return null;
    const tepi = Math.min(dx, dy, (dx + dy - 3) * 0.8);
    if (tepi < 1.1) return iy < 40 ? JOK[5] : ix < 24 ? JOK[4] : JOK[2];
    if (tepi < 2.1) return iy < 37 ? JOK[4] : ix < 24 ? JOK[3] : JOK[1];
    const lengkung = 0.74 - (iy - y0) / 52 - Math.abs(ix - 20) / 42;
    const jaring = (ix + iy) % 2 && (iy >> 1) % 2 ? -0.13 : 0;
    return nada(JOK.slice(0, 5), lengkung + jaring);
  });
  // Bantalan pinggang, jahitan, dan label
  l.kotak(16, 51, 16, 1, JOK[0]);
  l.kotak(16, 52, 16, 1, JOK[3]);
  l.kotak(23, 38, 1, 11, JOK[1]);
  l.kotak(24, 38, 1, 11, JOK[4]);
  l.kotak(21, 55, 6, 2, '#e9b65c');
  l.kotak(21, 56, 6, 1, '#a9713a');
  selimut(l);
}

/** Selimut rajut yang disampirkan di sandaran kursi. */
function selimut(l) {
  l.isi((x, y, ix, iy) => {
    const kiri = 10 + (iy < 34 ? 2 : 0);
    const kanan = 37 - (iy < 34 ? 2 : 0);
    if (ix < kiri || ix > kanan || iy < 32) return null;
    const bawah = 51 - Math.round((ix - 10) * 0.16) + (ix % 9 === 4 ? 1 : 0);
    if (iy > bawah + 2) return null;
    if (iy > bawah) return ix % 2 ? null : WOL[iy > bawah + 1 ? 1 : 2];
    const j = iy - 32;
    const garis = j % 9;
    const ramp = garis === 5 || garis === 7 || (garis === 6 && ix % 4 < 2) ? BATA : WOL;
    const lipat = Math.sin(ix * 0.75) * 0.14;
    const rajut = (ix + (iy >> 1)) % 2 ? 0 : -0.13;
    return nada(ramp, 0.86 - j / 60 - Math.abs(ix - 20) / 46 + lipat + rajut);
  });
}

function badan(l, napas) {
  const y = -napas;
  l.isi((x, yy, ix, iy) => {
    const j = iy - 21 - y;
    if (j < 0 || iy > 40) return null;
    const setengah = j < 8 ? 6 + Math.sqrt(j) * 3.2 : 14.6 - (j - 8) * 0.08;
    const d = (x - 24) / setengah;
    if (Math.abs(d) > 1) return null;
    const lipat =
      Math.abs(x - 24) < 1 && j > 11 ? -0.12 : derauHalus(ix / 3 + iy / 5, 7) > 0.74 ? -0.1 : 0;
    return nada(HOODIE, 0.74 - Math.abs(d + 0.25) * 0.42 - j / 60 + lipat);
  });
  // Tudung
  l.bola(24, 26.6 + y, 9.8, 5.4, HOODIE, { terang: 0.06 });
  l.isi((x, yy) => {
    const nx = (x - 24) / 7.4;
    const ny = (yy - 24.2 - y) / 3.6;
    const d = nx * nx + ny * ny;
    if (d > 1) return null;
    return ny > 0.45 ? HOODIE[3] : d > 0.6 ? HOODIE[1] : HOODIE[0];
  });
  l.isi((x, yy) => {
    const d = Math.hypot((x - 24) / 9.6, (yy - 26.4 - y) / 5.6);
    return d > 0.86 && d < 1 && yy > 28 + y ? HOODIE[0] : null;
  });
}

function lengan(l, a, { siku, tangan, jari = 0, depan = false }) {
  const bahu = [24 + a * 11.6, 28.5];
  const [sx, sy] = siku;
  const [tx, ty] = tangan;
  if (depan) {
    l.kapsul(...bahu, sx, sy, 4.2, 3.7, HOODIE);
    l.kapsul(sx, sy, tx, ty, 3.4, 2.4, HOODIE, { terang: 0.08 });
    const p = Math.hypot(tx - sx, ty - sy) || 1;
    const ux = (tx - sx) / p;
    const uy = (ty - sy) / p;
    l.kapsul(tx, ty, tx + ux * 0.8, ty + uy * 0.8, 2.6, 2.4, HOODIE.slice(0, 3));
    l.kapsul(tx + ux * 2.2, ty + uy * 2.2, tx + ux * 3.4, ty + uy * 3.4, 2, 1.7, KULIT, {
      terang: 0.1,
    });
    if (jari) l.titik(tx + ux * 4 - a, ty + uy * 4 - 1, KULIT[3]);
    return [tx + ux * 4, ty + uy * 4];
  }
  l.kapsul(tx, ty, sx, sy, 2.4, 3.2, HOODIE.slice(0, 4));
  l.kapsul(...bahu, sx, sy, 4.3, 3.8, HOODIE);
  return null;
}

function kepala({ toleh = 0 } = {}) {
  const l = new Lembar(L, T);
  // Leher
  l.kapsul(24, 17, 24, 22, 3.8, 3.6, KULIT.slice(0, 3));
  l.kotak(20, 21, 8, 1, KULIT[0]);
  if (toleh) {
    l.bola(32, 13.5, 3, 4.4, KULIT, { terang: 0.1 });
    l.titik(34, 13, KULIT[3]);
    l.titik(35, 14, KULIT[2]);
  }
  // Rambut berlapis
  l.isi((x, y, ix, iy) => {
    const nx = (x - 24 - toleh * 0.5) / 10;
    const ny = (y - 10.8) / 9.6;
    const sudut = Math.atan2(nx, -ny);
    const gerigi =
      (derauHalus(sudut * 5 + 30, 3) - 0.5) * 0.2 + (derauHalus(sudut * 11 + 9, 5) - 0.5) * 0.12;
    const d = Math.sqrt(nx * nx + ny * ny) + gerigi;
    if (d > 1) return null;
    if (iy > 18 + ((ix * 5) % 3)) return null;
    const helai = derauHalus(sudut * 7 + d * 2.2 + 40, 8) - 0.5;
    const kilap = Math.abs(d - 0.62) < 0.11 && ny < 0 ? 0.24 : 0;
    return nada(RAMBUT, 0.5 - ny * 0.4 - nx * 0.12 + helai * 0.5 + kilap);
  });
  // Jambul
  for (const [x, y] of [
    [18, 1],
    [19, 0],
    [25, 0],
    [26, 1],
    [30, 2],
    [31, 1],
  ])
    l.titik(x, y, RAMBUT[2]);
  // Ujung rambut di tengkuk
  for (const [x, h] of [
    [18, 2],
    [20, 3],
    [22, 2],
    [24, 3],
    [26, 2],
    [28, 3],
    [29, 1],
  ])
    l.kotak(x, 18, 1, h, RAMBUT[1]);
  // Bando headphone
  l.isi((x, y) => {
    const d = Math.hypot((x - 24) / 11.2, (y - 12) / 10.6);
    if (d < 0.9 || d > 1.06 || y > 9) return null;
    return d > 0.98 ? TEAL[y < 4 ? 4 : 3] : TEAL[1];
  });
  // Penutup telinga
  for (const a of [-1, 1]) {
    const x = a < 0 ? 11 : 34 - toleh;
    l.isi((px, py, ix, iy) => {
      const i = ix - x;
      const j = iy - 8;
      if (i < 0 || i > 3 || j < 0 || j > 8) return null;
      if ((i === (a < 0 ? 0 : 3) && (j === 0 || j === 8)) || (j === 8 && i === 3)) return null;
      const luar = a < 0 ? i : 3 - i;
      return luar === 0
        ? TEAL[j < 4 ? 3 : 2]
        : luar === 1
          ? TEAL[j < 3 ? 4 : 2]
          : luar === 2
            ? TEAL[1]
            : TEAL[0];
    });
    l.titik(a < 0 ? x : x + 3, 13, '#ffd37a');
  }
  return l;
}

function rokok(l, x, y, nyala) {
  l.titik(x, y, '#f7efe2');
  l.titik(x + 1, y - 1, '#e3d6c4');
  l.titik(x + 2, y - 2, nyala ? '#ffe08a' : '#ff8a3c');
  return [Math.round(x + 2), Math.round(y - 2)];
}

function susun({ napas = 0, kx = 0, ky = 0, toleh = 0, kiri, kanan, rokokNyala = null }) {
  const l = new Lembar(L, T);
  kaki(l);
  const tubuh = new Lembar(L, T);
  let ujung = null;
  if (!kiri.depan) lengan(tubuh, -1, kiri);
  if (!kanan.depan) lengan(tubuh, 1, kanan);
  badan(tubuh, napas);
  if (kiri.depan) lengan(tubuh, -1, kiri);
  tubuh.tepi(TINTA);
  l.tumpuk(tubuh);
  l.tumpuk(kepala({ toleh }).tepi(TINTA), kx, 1 + ky - napas);
  const kursi = new Lembar(L, T);
  sandaran(kursi);
  l.tumpuk(kursi.tepi(TINTA));
  if (kanan.depan) {
    const tangan = new Lembar(L, T);
    const u = lengan(tangan, 1, kanan);
    l.tumpuk(tangan.tepi(TINTA));
    if (rokokNyala !== null) ujung = rokok(l, u[0], u[1], rokokNyala);
  }
  const alas = new Lembar(L, T).tumpuk(l).tepi(TINTA);
  const anchor = { kepala: [24 + kx, 4 + ky] };
  if (ujung) anchor.ujungRokok = ujung.map((v, i) => Math.min(v, [L, T][i] - 1));
  return { lembar: alas, anchor };
}

const KETIK = (a, dx = 0, dy = 0) => ({
  siku: [24 + a * (15.6 + dx), 40 + dy],
  tangan: [24 + a * 12, 34],
});
const TETIKUS = { siku: [41, 38], tangan: [42.4, 33.5], depan: true };
const TETIKUS_KLIK = { ...TETIKUS, tangan: [42.4, 34], jari: 1 };

export function animasiKarakter() {
  const kerja = [
    {},
    { ki: [0.6, -1] },
    { ka: [0.6, -1] },
    { ki: [0, -1], ka: [0.6, 0] },
    { napas: 1, ka: [0, -1] },
    { napas: 1, ki: [0.6, -1] },
    { napas: 1 },
    { napas: 1, ka: [0.6, -1], ky: 1 },
    { ky: 1 },
    { ky: 1, ki: [0, -1] },
    { ka: [0.6, -1] },
    { ki: [0.6, 0] },
    { kx: 1, kanan: TETIKUS },
    { kx: 1, napas: 1, kanan: TETIKUS_KLIK },
    { kx: 1, napas: 1, kanan: TETIKUS },
    { kanan: TETIKUS_KLIK },
  ].map(({ ki = [0, 0], ka = [0, 0], kanan, ...s }) =>
    susun({ ...s, kiri: KETIK(-1, ...ki), kanan: kanan ?? KETIK(1, ...ka) }),
  );

  const kiri = { siku: [7.4, 40], tangan: [8, 43], depan: true };
  const santai = { siku: [41, 39.5], tangan: [41, 43], depan: true };
  const angkat = { siku: [42.4, 37], tangan: [43, 31], depan: true };
  const dekat = { siku: [42.6, 35], tangan: [41.4, 24], depan: true };
  const mulut = { siku: [42.6, 34], tangan: [39.6, 20.6], depan: true };
  const urutan = [
    [santai, {}],
    [santai, {}],
    [santai, { napas: 1 }],
    [santai, { napas: 1 }],
    [angkat, {}],
    [dekat, {}],
    [mulut, { toleh: 1, hisap: 1 }],
    [mulut, { toleh: 1, hisap: 1, napas: 1 }],
    [mulut, { toleh: 1, hisap: 1, napas: 1 }],
    [dekat, { toleh: 1, napas: 1 }],
    [angkat, { napas: 1 }],
    [santai, { ky: 1, embus: 1 }],
    [santai, { ky: 1 }],
    [santai, { ky: 1 }],
    [santai, {}],
    [santai, { napas: 1 }],
  ];
  const istirahat = urutan.map(([kanan, { hisap = 0, embus = 0, ...s }]) => {
    const f = susun({ ...s, kiri, kanan, rokokNyala: Boolean(hisap) });
    if (hisap) f.anchor.hisap = f.anchor.ujungRokok;
    if (embus) f.anchor.embus = [28, 14];
    return f;
  });
  return { kerja: { fps: 6, frame: kerja }, istirahat: { fps: 4, frame: istirahat } };
}
