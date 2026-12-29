import { buatAcak, rentang } from '../acak';
import { cincin, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { PALET } from '../palet';
import { Papan } from '../sprite/format';
import { lampuMejaMenyala, type Konteks } from './konteks';

const D = MANIFEST.dekorasi;
const WARNA_BOHLAM = [PALET.lampu, PALET.tealTerang, PALET.cahaya, PALET.merah];
const NADA = ['.###', '.#.#', '.#..', '##..', '##..'];

interface Bohlam {
  x: number;
  y: number;
  warna: string;
  fase: number;
}

interface Nada {
  x: number;
  y: number;
  umur: number;
  fase: number;
  warna: string;
}

function bentukNeon(): [number, number][] {
  const { w, h } = D.neon;
  const p = new Papan(w, h);
  p.elips(w / 2, h / 2 + 2, w / 2 - 2, h / 2 - 3, '#');
  for (let i = 0; i < 6; i++) {
    p.kotak(3 + Math.floor(i / 2), 2 + i, 6 - i, 1, '#');
    p.kotak(w - 9 + Math.ceil(i / 2), 2 + i, 6 - i, 1, '#');
  }
  const tepi: [number, number][] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (p.ambil(x, y) !== '#') continue;
      if (
        p.ambil(x - 1, y) !== '#' ||
        p.ambil(x + 1, y) !== '#' ||
        p.ambil(x, y - 1) !== '#' ||
        p.ambil(x, y + 1) !== '#'
      ) {
        tepi.push([x, y]);
      }
    }
  }
  const mataY = Math.round(h / 2 + 1);
  tepi.push([Math.round(w / 2) - 4, mataY], [Math.round(w / 2) + 3, mataY]);
  for (let i = 0; i < 4; i++) {
    tepi.push([1 + i, mataY + 3], [w - 2 - i, mataY + 3]);
  }
  return tepi;
}

function bangunBohlam(): { kabel: [number, number][]; bohlam: Bohlam[] } {
  const { y, kait, turun, jarak } = D.lampuTali;
  const kabel: [number, number][] = [];
  const bohlam: Bohlam[] = [];
  const acak = buatAcak(31);
  let n = 0;
  for (let s = 0; s < kait.length - 1; s++) {
    const a = kait[s];
    const b = kait[s + 1];
    for (let x = a; x <= b; x++) {
      const t = (x - a) / (b - a);
      const yy = Math.round(y + turun * Math.sin(Math.PI * t));
      kabel.push([x, yy]);
      if ((x - a) % jarak === Math.floor(jarak / 2) && x !== b) {
        bohlam.push({
          x,
          y: yy + 1,
          warna: WARNA_BOHLAM[n++ % WARNA_BOHLAM.length],
          fase: rentang(acak, 0, Math.PI * 2),
        });
      }
    }
  }
  return { kabel, bohlam };
}

export function buatDekorasi(seed: number) {
  const acak = buatAcak(seed + 77);
  const { kabel, bohlam } = bangunBohlam();
  const neon = bentukNeon();
  const nada: Nada[] = [];
  let timerNada = 0;

  function cahayaBohlam(b: Bohlam, t: number) {
    return 0.6 + 0.4 * Math.sin(t * 2 + b.fase);
  }

  return {
    perbarui({ dt, gerak }: Konteks, musik: boolean) {
      if (!gerak) {
        nada.length = 0;
        return;
      }
      const [sx, sy] = D.radio.sumberNada;
      if (musik) {
        timerNada -= dt;
        if (timerNada <= 0) {
          timerNada = rentang(acak, 0.6, 1.1);
          nada.push({
            x: sx + rentang(acak, -4, 4),
            y: sy,
            umur: 0,
            fase: rentang(acak, 0, 6),
            warna: nada.length % 2 === 0 ? PALET.cahaya : PALET.tealTerang,
          });
          if (nada.length > 8) nada.shift();
        }
      }
      for (let i = nada.length - 1; i >= 0; i--) {
        const n = nada[i];
        n.umur += dt;
        n.y -= 7 * dt;
        n.x += Math.sin(n.umur * 2.5 + n.fase) * 6 * dt;
        if (n.umur > 2.6) nada.splice(i, 1);
      }
    },

    gambarTali(ctx: Ctx, { t, gerak, k }: Konteks) {
      for (const [x, y] of kabel) kotak(ctx, x, y, 1, 1, PALET.hitam);
      const nyala = lampuMejaMenyala(k);
      ctx.save();
      for (const b of bohlam) {
        ctx.globalAlpha = nyala && gerak ? cahayaBohlam(b, t) : 1;
        kotak(ctx, b.x, b.y, 2, 2, nyala ? b.warna : PALET.abuUngu);
      }
      ctx.restore();
    },

    gambarNeonMati(ctx: Ctx, k: Konteks['k']) {
      if (lampuMejaMenyala(k)) return;
      for (const [x, y] of neon) kotak(ctx, D.neon.x + x, D.neon.y + y, 1, 1, PALET.teal1);
    },

    gambarAtas(ctx: Ctx, { k, t, gerak }: Konteks, musik: boolean, diKamar: boolean) {
      const nyala = diKamar && lampuMejaMenyala(k);
      if (nyala) {
        const [lx, ly] = D.lampuLantai.pusatCahaya;
        cincin(ctx, lx, ly, [6, 12, 20, 30], [0.16, 0.11, 0.07, 0.04], '#F0CB87');
        const [nx, ny] = D.neon.pusatCahaya;
        cincin(ctx, nx, ny, [6, 11, 17], [0.12, 0.07, 0.04], PALET.tealTerang);
        for (const [x, y] of neon) kotak(ctx, D.neon.x + x, D.neon.y + y, 1, 1, PALET.tealTerang);
        for (const b of bohlam) {
          cincin(
            ctx,
            b.x + 1,
            b.y + 1,
            [2, 4],
            [0.25, 0.1],
            b.warna,
            gerak ? cahayaBohlam(b, t) : 1,
          );
        }
      }
      const daftar: Nada[] =
        gerak || !musik
          ? nada
          : [
              {
                x: D.radio.sumberNada[0] - 3,
                y: D.radio.sumberNada[1] - 6,
                umur: 0.8,
                fase: 0,
                warna: PALET.cahaya,
              },
              {
                x: D.radio.sumberNada[0] + 3,
                y: D.radio.sumberNada[1] - 15,
                umur: 1.6,
                fase: 0,
                warna: PALET.tealTerang,
              },
            ];
      ctx.save();
      for (const n of daftar) {
        ctx.globalAlpha = Math.max(0, 1 - n.umur / 2.6);
        NADA.forEach((baris, j) => {
          for (let i = 0; i < baris.length; i++) {
            if (baris[i] === '#')
              kotak(ctx, Math.round(n.x) + i, Math.round(n.y) + j, 1, 1, n.warna);
          }
        });
      }
      ctx.restore();
    },
  };
}
