import { LEBAR, hex } from './pustaka.mjs';
import { mejaFuji } from './meja.mjs';
import { sudutFuji } from './sudut.mjs';
import { POLA, kanvasDepan, karpet, lampion, lantaiPapan, perabot, propFuji } from './depan.mjs';

const GELAP = ['#2a1a26', '#43283a', '#5e3843', '#80504b', '#a87058'].map(hex);

export function depanFuji() {
  const k = kanvasDepan();
  lantaiPapan(k, 201, ['#4a2c33', '#7a4c3f', '#99654a', '#b27d57', '#d19f6d'].map(hex));
  // Pagar rendah
  k.kotak(0, 176, LEBAR, 5, GELAP[2]);
  k.kotak(0, 176, LEBAR, 1, GELAP[4]);
  k.kotak(0, 180, LEBAR, 1, GELAP[0]);
  k.kotak(0, 187, LEBAR, 2, GELAP[2]);
  k.kotak(0, 187, LEBAR, 1, GELAP[3]);
  k.kotak(0, 197, LEBAR, 5, GELAP[1]);
  k.kotak(0, 197, LEBAR, 1, GELAP[3]);
  k.kotak(0, 201, LEBAR, 1, GELAP[0]);
  for (let x = 12; x < LEBAR; x += 38) {
    k.kotak(x, 172, 6, 30, GELAP[2]);
    k.kotak(x, 172, 1, 30, GELAP[4]);
    k.kotak(x + 5, 172, 1, 30, GELAP[0]);
    k.kotak(x - 1, 170, 8, 2, GELAP[3]);
    k.kotak(x + 1, 168, 4, 2, hex('#e0b04c'));
  }
  // Balok atap
  k.kotak(0, 0, LEBAR, 8, GELAP[1]);
  k.kotak(0, 5, LEBAR, 1, GELAP[2]);
  k.kotak(0, 7, LEBAR, 1, GELAP[0]);
  for (let x = 6; x < LEBAR; x += 26) {
    k.kotak(x, 0, 7, 11, GELAP[2]);
    k.kotak(x, 0, 1, 11, GELAP[3]);
    k.kotak(x, 10, 7, 1, GELAP[0]);
  }
  lampion(k.gantung, 100, 12, 15, 20, hex('#e2563f'), hex('#a8353a'), hex('#c4463b'));
  lampion(k.gantung, 384, 12, 15, 20, hex('#e2563f'), hex('#a8353a'), hex('#c4463b'));
  karpet(
    k,
    {
      dasar: hex('#36506f'),
      motif: hex('#e6d3b0'),
      tepi: hex('#243650'),
      rumbai: hex('#e6d3b0'),
    },
    POLA.ombak,
  );
  perabot(k, mejaFuji, sudutFuji);
  propFuji(k);
  return k;
}
