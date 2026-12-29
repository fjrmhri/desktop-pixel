import { hex, kali } from './pustaka.mjs';
import { TINTA, bayang, bulat, cap } from './depan.mjs';

const ramp = (...w) => w.map(hex);
const BIRU = hex('#2b69ab');
const EMAS = ramp('#7d4f22', '#bd8536', '#ecc25c', '#fff0b4');

/** Kasur kucing; `tepi(x, y)` memberi warna anyaman atau kain di bibirnya. */
function kasur(k, tepi, dalam, bantal) {
  bayang(k, 438, 210, 25, 6);
  k.elips(437, 206, 22, 8, TINTA);
  k.elips(437, 205, 21, 7, (x, y, dx, dy) => kali(tepi(x, y), dy > 0.35 ? 0.76 : 0.92));
  k.elips(437, 204, 21, 6, (x, y, dx) => kali(tepi(x, y), dx < -0.4 ? 1.12 : 1));
  k.elips(437, 203, 17, 4, dalam);
  k.elips(437, 204, 16, 3, (x, y, dx, dy) =>
    (dx / 0.8) ** 2 + (dy + 0.2) ** 2 < 0.3 ? kali(bantal, 1.06) : bantal,
  );
}

/** Tiga wadah lilin di lantai; letak sumbunya sama di semua latar. */
function lilinLantai(k, [gelap, dasar, terang], isi, hiasan) {
  bayang(k, 337, 218, 12, 3);
  for (const [x, y, t] of [
    [328, 218, 11],
    [334, 219, 7],
    [340, 218, 9],
  ]) {
    k.kotak(x, y - t, 5, t, dasar);
    k.kotak(x, y - t, 1, t, terang);
    k.kotak(x + 4, y - t, 1, t, gelap);
    k.kotak(x, y - 1, 5, 1, gelap);
    k.kotak(x + 1, y - t, 3, 1, isi);
    hiasan(x, y, t);
    k.titik(x + 2, y - t - 1, hex('#4a2f2a'));
  }
}

/** Dudukan bundar rendah: sisi tegak dan permukaan elips. */
function dudukan(k, sisi, atas, { t = 15, rx = 19 } = {}) {
  bayang(k, 387, 253, 25, 6);
  for (let i = -rx; i <= rx; i++) {
    const u = i / rx;
    const lekuk = Math.round(5 * Math.sqrt(1 - u * u));
    for (let j = 0; j < t + lekuk; j++) {
      const c = Math.abs(i) === rx || j === t + lekuk - 1 ? TINTA : sisi(i, j - lekuk, u);
      k.titik(387 + i, 235 + j, c);
    }
  }
  k.elips(387, 235, rx, 5.4, (x, y, dx, dy) =>
    dx * dx + dy * dy > 0.86 ? kali(atas(x, y, 1), 0.8) : atas(x, y, dx * dx + dy * dy),
  );
}

function bukuTerbuka(k, sampul) {
  k.kotak(373, 232, 17, 4, sampul);
  k.kotak(374, 230, 7, 5, hex('#fff3d8'));
  k.kotak(382, 230, 7, 5, hex('#f3dfb8'));
  k.kotak(381, 231, 1, 4, hex('#c9a878'));
  for (const y of [231, 233]) {
    k.kotak(375, y, 5, 1, hex('#cdb08a'));
    k.kotak(383, y, 4 + (y % 2), 1, hex('#bb9c76'));
  }
}

/** Anyaman bambu atau rotan setinggi `t` dengan bibir. */
function anyaman(k, cx, y, lebar, t, [gelap, dasar, terang]) {
  for (let j = 0; j < t; j++) {
    const s = lebar - Math.floor(j / 5);
    for (let i = -s; i <= s; i++) {
      const silang = (Math.floor((i + 60) / 3) + Math.floor(j / 2)) % 2;
      const c = silang ? dasar : i < 0 ? terang : gelap;
      k.titik(cx + i, y + j, Math.abs(i) === s ? TINTA : c);
    }
  }
  k.kotak(cx - lebar - 1, y - 1, lebar * 2 + 3, 2, terang);
  k.kotak(cx - lebar - 1, y + 1, lebar * 2 + 3, 1, gelap);
  k.kotak(cx - lebar + 4, y + t, lebar * 2 - 7, 1, TINTA);
}

/** Bola temari: benang sutra bermotif bintang. */
function temari(k, cx, cy, r, dasar, benang) {
  k.elips(cx, cy, r, r, (x, y, dx, dy) => {
    if (dx * dx + dy * dy > 0.84) return kali(dasar, 0.45);
    const sudut = Math.abs(Math.sin(Math.atan2(dy, dx) * 3));
    const d = Math.hypot(dx, dy);
    const c = d < 0.2 || Math.abs(d - 0.34 - sudut * 0.34) < 0.12 ? benang : dasar;
    return kali(c, 1.1 - (dx + dy) * 0.2);
  });
}

const BAMBU = ramp('#7d5a34', '#a98148', '#d9b574');

/** Zabuton bertumpuk, temari, dan lilin dalam ruas bambu. */
export function sudutFuji(k) {
  // Zabuton: persegi empuk berumbai
  bayang(k, 387, 254, 27, 5);
  const bantal = (y, t, warna, motif) => {
    for (let j = 0; j < t; j++) {
      const s = 21 - (j === 0 || j === t - 1 ? 2 : j === 1 || j === t - 2 ? 1 : 0);
      for (let i = -s; i <= s; i++) {
        const c = Math.abs(i) === s || j === t - 1 ? kali(warna, 0.45) : motif(i, j);
        k.titik(387 + i, y + j, kali(c, 1.12 - (j / t) * 0.42));
      }
    }
    for (const a of [-1, 1]) k.kotak(387 + a * 21, y + t - 3, 1, 4, hex('#f0d79a'));
  };
  const krem = hex('#e9d3a8');
  bantal(245, 9, krem, (i, j) => ((i + 42) % 7 === 0 && j % 3 ? hex('#cfa978') : krem));
  const nila = hex('#38587f');
  const benang = hex('#dfe6ea');
  bantal(232, 14, nila, (i, j) => {
    const a = (i + 42) % 8;
    const b = (j + 2) % 6;
    return (a === b || a + b === 6) && (i + j) % 2 === 0 ? benang : nila;
  });
  bukuTerbuka(k, hex('#a8433e'));
  k.kotak(393, 226, 7, 7, hex('#d9cdbb'));
  k.kotak(393, 226, 2, 7, hex('#fbf3e4'));
  k.kotak(399, 226, 1, 7, hex('#a5958a'));
  k.kotak(394, 226, 5, 1, hex('#93b45a'));
  k.kotak(393, 229, 7, 1, hex('#4f7f9c'));
  k.kotak(392, 233, 9, 1, hex('#7a5040'));
  // Keranjang temari
  bayang(k, 130, 243, 20, 5);
  temari(k, 121, 220, 7, hex('#c23f4c'), hex('#ffd98a'));
  temari(k, 139, 220, 7, hex('#3f6f98'), hex('#f3e6d0'));
  temari(k, 130, 216, 7.5, hex('#f0dcc0'), hex('#d0607c'));
  anyaman(k, 130, 225, 15, 18, BAMBU);
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 10; i++) {
      if (j === 12 && i % 2) continue;
      const ombak = (i + (j >> 2) * 2) % 4 === 0 || j % 4 === 0;
      k.titik(115 + i, 224 + j, hex(ombak ? '#dfe6ea' : i > 7 ? '#2a4566' : '#38587f'));
    }
  // Lilin di ruas bambu
  lilinLantai(k, ramp('#44683a', '#6f9850', '#a9c878'), hex('#ffeec4'), (x, y, t) => {
    k.kotak(x, y - 5, 5, 1, hex('#3a5a34'));
    k.kotak(x, y - 4, 5, 1, hex('#bcd68c'));
    if (t > 8) k.titik(x + 1, y - 8, hex('#d5e6a8'));
  });
  kasur(
    k,
    (x, y) => hex((x * 2 + y) % 6 < 1 ? '#dfe6ea' : '#41648c'),
    hex('#22364f'),
    hex('#efdcb8'),
  );
}

/** Bangku tatami, hibachi dengan cerek besi, dan lilin berselubung kertas washi. */
export function sudutKyoto(k) {
  const jerami = ramp('#8f8a50', '#b3ab66', '#cfc786');
  dudukan(
    k,
    (i, j, u) => {
      if (j < 1 || (j > 9 && j < 13)) return hex((i + 40) % 5 === 0 ? '#ecc25c' : '#7a2430');
      return kali(jerami[j % 2 ? 1 : 0], 1.1 - u * 0.25);
    },
    (x, y) => jerami[y % 2 ? 2 : (x >> 1) % 7 === 0 ? 0 : 1],
  );
  bukuTerbuka(k, hex('#2f4f6c'));
  cap(
    k,
    392,
    226,
    ['kkkkkkkkk', 'kmmmMMmmd', 'kkkkkkkdd', '.khkkkdd.', '.khkkkd..', '..kkkd...', '..dddd...'],
    { k: '#54505c', h: '#8f8a98', d: '#2f2b38', m: '#7fa045', M: '#b4cf6a' },
  );
  // Hibachi keramik biru-putih dengan bara
  bayang(k, 131, 243, 21, 5);
  for (let j = 0; j < 18; j++) {
    const s = Math.round(16 - (j / 17) ** 2.4 * 5);
    for (let i = -s; i <= s; i++) {
      const u = i / s;
      const gel = Math.sin(i * 0.8) * 1.2;
      const hias = Math.abs(j - 8 - gel) < 1 || j === 3 || j === 14;
      const c = hias
        ? hex('#35608c')
        : hex(u < -0.5 ? '#ffffff' : u < 0.45 ? '#eee6dc' : '#c4b9b8');
      k.titik(130 + i, 226 + j, Math.abs(i) === s ? TINTA : c);
    }
  }
  k.kotak(119, 244, 23, 1, TINTA);
  k.elips(130, 226, 17, 4, hex('#dcd4cc'));
  k.elips(130, 226, 14, 2.8, hex('#4a3a3c'));
  for (const [x, y] of [
    [120, 226],
    [123, 227],
    [137, 227],
    [140, 226],
  ]) {
    k.kotak(x, y, 2, 1, hex('#ff8a3c'));
    k.titik(x + 1, y, hex('#ffd98a'));
  }
  // Cerek tetsubin
  bulat(k, 130, 219, 9, 7, ramp('#23222c', '#3b3a48', '#5a5868', '#8a889a'));
  for (let i = 0; i < 12; i += 2) {
    k.titik(124 + i, 219, hex('#77758a'));
    k.titik(125 + i, 221, hex('#77758a'));
  }
  k.kotak(126, 212, 9, 1, hex('#5a5868'));
  k.kotak(129, 210, 3, 2, EMAS[1]);
  k.titik(129, 210, EMAS[3]);
  k.garis(138, 219, 143, 214, hex('#3b3a48'), 2);
  k.garis(122, 214, 125, 206, hex('#23222c'));
  k.garis(125, 206, 135, 206, hex('#5a5868'));
  k.garis(135, 206, 138, 214, hex('#23222c'));
  lilinLantai(k, ramp('#c9a878', '#f3e2bd', '#fff6de'), hex('#ffd98a'), (x, y, t) => {
    k.kotak(x, y - 2, 5, 2, hex('#3a2026'));
    k.kotak(x, y - t, 5, 1, hex('#7a2430'));
    k.kotak(x + 2, y - t + 3, 1, 1, hex('#c8452f'));
    if (t > 8) k.kotak(x + 1, y - t + 4, 3, 1, hex('#e4643a'));
  });
  kasur(k, (x, y) => BAMBU[(Math.floor(x / 3) + y) % 2 ? 1 : 2], hex('#4a2428'), hex('#b8484a'));
}

/** Pouf anyaman bergaris biru, keranjang piknik, dan lilin di gelas gerabah. */
export function sudutAmalfi(k) {
  dudukan(
    k,
    (i, j, u) => {
      const pita = j > 2 && j < 5 ? '#2b69ab' : j > 7 && j < 10 ? '#2b69ab' : null;
      const serat = (i + j + 60) % 3 === 0 ? '#c49a5c' : '#e6c68c';
      return kali(hex(pita ?? serat), 1.08 - u * 0.24);
    },
    (x, y, d) => hex(d > 0.5 && d < 0.72 ? '#2b69ab' : (x + y) % 3 ? '#f0d8a4' : '#d3ad6c'),
  );
  bukuTerbuka(k, hex('#2f8a86'));
  k.kotak(393, 226, 7, 8, hex('#fbf6e8'));
  k.kotak(399, 226, 1, 8, hex('#c4b8b4'));
  k.kotak(394, 226, 5, 1, hex('#c98a58'));
  k.kotak(395, 226, 2, 1, hex('#fff3dc'));
  for (let i = 0; i < 7; i++) k.titik(393 + i, 229 + (i % 2), BIRU);
  k.kotak(393, 232, 7, 1, hex('#f2c33c'));
  k.kotak(400, 228, 2, 1, hex('#fbf6e8'));
  k.kotak(401, 229, 1, 3, hex('#c4b8b4'));
  k.kotak(400, 232, 2, 1, hex('#c4b8b4'));
  // Keranjang piknik: roti, anggur, botol
  bayang(k, 130, 243, 20, 5);
  k.garis(118, 226, 122, 209, hex('#8f5f38'));
  k.garis(122, 209, 138, 209, hex('#b98451'));
  k.garis(138, 209, 142, 226, hex('#8f5f38'));
  for (const [x, y] of [
    [117, 211],
    [122, 214],
  ]) {
    k.garis(x, y, x + 7, y + 16, hex('#8f5528'), 5);
    k.garis(x, y, x + 7, y + 16, hex('#d99a54'), 4);
    for (let i = 1; i < 5; i++) k.kotak(x + i * 1.6 - 1, y + i * 3, 3, 1, hex('#ffdc96'));
  }
  k.kotak(133, 213, 5, 14, hex('#3f6b4a'));
  k.kotak(134, 207, 3, 6, hex('#3f6b4a'));
  k.kotak(133, 213, 1, 14, hex('#8fbf80'));
  k.kotak(134, 206, 3, 2, hex('#b43a46'));
  k.kotak(133, 217, 5, 5, hex('#fbeed4'));
  k.kotak(134, 219, 3, 1, hex('#c8793f'));
  for (const [x, y] of [
    [139, 219],
    [142, 219],
    [140, 222],
    [143, 222],
    [138, 223],
  ]) {
    k.cakram(x, y, 1.5, hex('#6a3a7c'));
    k.titik(x - 1, y - 1, hex('#b487c8'));
  }
  anyaman(k, 130, 225, 16, 18, ramp('#8f5f38', '#b98451', '#e0b074'));
  for (let j = 0; j < 12; j++) {
    const s = 10 - Math.max(0, j - 5);
    for (let i = -s; i <= s; i++) {
      const a = (i + 40) % 4 < 2;
      const b = j % 4 < 2;
      k.titik(126 + i, 224 + j, hex(a && b ? '#c8453d' : a || b ? '#ee9c8c' : '#fff6ea'));
    }
  }
  lilinLantai(k, ramp('#8a4636', '#cf744c', '#eda06c'), hex('#ffeec4'), (x, y, t) => {
    k.kotak(x, y - t, 5, 1, hex('#fbf3e4'));
    k.kotak(x, y - 4, 5, 2, hex('#fbf3e4'));
    k.titik(x + 1, y - 4, BIRU);
    k.titik(x + 3, y - 3, BIRU);
  });
  kasur(k, (x) => hex(x % 6 < 3 ? '#fbf3e4' : '#3f7fb8'), hex('#24507c'), hex('#f3d878'));
}

/** Bangku beledu berumbai emas, biola di dudukan, dan lilin gelas Murano. */
export function sudutVenesia(k) {
  const beledu = ramp('#5a1424', '#8a2234', '#b43a46', '#d9626a');
  for (const x of [372, 400]) {
    k.kotak(x, 250, 3, 6, EMAS[1]);
    k.kotak(x, 250, 1, 6, EMAS[3]);
  }
  dudukan(
    k,
    (i, j, u) => {
      if (j > 11) return EMAS[(i + 40) % 2 ? 2 : 1];
      if (j > 9) return EMAS[1];
      const lipat = Math.abs((((i + 40) / 6) % 1) - 0.5);
      return kali(beledu[lipat < 0.12 ? 0 : lipat > 0.38 ? 2 : 1], 1.1 - u * 0.25);
    },
    (x, y) => {
      const a = (((x - 387) % 10) + 10) % 10;
      const b = y - 235;
      if ((a === 0 && b === 0) || (a === 5 && Math.abs(b) === 3)) return EMAS[2];
      return beledu[Math.abs(a - 5) === Math.abs(b) + 2 ? 1 : b < -1 ? 3 : 2];
    },
  );
  bukuTerbuka(k, hex('#274b63'));
  cap(
    k,
    391,
    226,
    [
      '.wccccw...',
      '.wwwwwwgg.',
      '.wpwwps.g.',
      '.wwppws.g.',
      '.wwwwssg..',
      '..wwss....',
      'ggggggggg.',
    ],
    { w: '#fff8ee', s: '#cdbcbc', c: '#5a3024', p: '#d9626a', g: '#ecc25c' },
  );
  // Biola di dudukannya, lembar musik di sampingnya
  bayang(k, 131, 245, 19, 4);
  k.garis(124, 245, 130, 232, hex('#3a2430'), 2);
  k.garis(138, 245, 132, 232, hex('#3a2430'), 2);
  cap(
    k,
    122,
    198,
    [
      '........kk.......',
      '.......kddk......',
      '......bkddkb.....',
      '........kk.......',
      '......bkkkkb.....',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '........kk.......',
      '....ooookkoooo...',
      '...oyyyykkyyyno..',
      '..oyyllykkyyynno.',
      '..oyylyykkyyynno.',
      '..oyyyyykkyyynno.',
      '...oyyyykkyynno..',
      '....oyyykkynno...',
      '....oykykkykno...',
      '....oykykkykno...',
      '...oyykykkyknno..',
      '..oyyykssssknnno.',
      '.oyylyyykkyyynnno',
      '.oyylyyykkyyynnno',
      '.oyyyyyykkyyynnno',
      '.oyyyyyyddyyynnno',
      '..oyyyyyddyynnno.',
      '...ooyyyddynnoo..',
      '.....oooooooo....',
    ],
    {
      k: '#2a1820',
      d: '#54303a',
      b: '#d9ad72',
      o: '#5a2418',
      y: '#c0683a',
      l: '#f0a868',
      n: '#8f4428',
      s: '#f6e4c2',
    },
  );
  k.garis(114, 243, 121, 205, hex('#7a4630'));
  k.garis(115, 243, 122, 205, hex('#fbf3e4'));
  for (const [x, y] of [[139, 243]]) {
    k.kotak(x, y, 13, 5, hex('#fbf0d8'));
    k.kotak(x, y + 5, 13, 1, hex('#8d7a74'));
    for (const j of [1, 3]) k.kotak(x + 1, y + j, 11, 1, hex('#cdb9a4'));
    for (const i of [2, 5, 9]) k.kotak(x + i, y + 1 + (i % 2), 1, 2, TINTA);
  }
  const KACA = [ramp('#8a2234', '#d9626a', '#ffb0a8'), ramp('#235a86', '#4f9cc0', '#c4ecf4')];
  lilinLantai(k, KACA[0], hex('#ffeec4'), (x, y, t) => {
    if (t < 8) {
      k.kotak(x, y - t, 5, t, KACA[1][1]);
      k.kotak(x, y - t, 1, t, KACA[1][2]);
      k.kotak(x + 4, y - t, 1, t, KACA[1][0]);
    }
    k.kotak(x, y - t, 5, 1, EMAS[2]);
    k.kotak(x + 1, y - t, 3, 1, hex('#ffeec4'));
    k.kotak(x, y - 1, 5, 1, EMAS[1]);
    for (let j = 3; j < t - 1; j += 3) k.titik(x + 1 + (j % 3 ? 1 : 0), y - j, hex('#fff0e8'));
  });
  kasur(
    k,
    (x, y) => (y < 201 || (x + y) % 7 === 0 ? EMAS[2] : beledu[2]),
    beledu[0],
    hex('#efd9c0'),
  );
}
