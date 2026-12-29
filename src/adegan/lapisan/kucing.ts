import { elips, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { bangunSprite } from '../sprite/format';
import { SPRITE_KUCING } from '../sprite/kucing';
import { posisiGambar, type Kucing } from '@/logika/kucing';

const FONT: Record<string, string[]> = {
  M: ['#.#', '###', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  z: ['###', '..#', '.#.', '#..', '###'],
};

const HATI = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

function gambarHuruf(ctx: Ctx, x: number, y: number, ch: string, warna: string) {
  FONT[ch].forEach((baris, j) => {
    for (let i = 0; i < baris.length; i++)
      if (baris[i] === '#') kotak(ctx, x + i, y + j, 1, 1, warna);
  });
}

export function buatLapisanKucing() {
  const sprite = bangunSprite(SPRITE_KUCING);
  const { kucing: m } = MANIFEST;

  return {
    gambar(ctx: Ctx, k: Kucing, gerak: boolean, t: number) {
      const anim = k.state;
      const n = sprite.jumlahFrame(anim);
      const idx =
        gerak || k.state === 'reaksi' || k.state === 'lompat'
          ? Math.floor(k.waktu * sprite.fps(anim)) % n
          : 0;
      const pos = posisiGambar(k);
      const left = Math.round(pos.x - m.frameW / 2);
      const top = Math.round(pos.y - m.frameH);
      const tanah =
        k.state === 'lompat' ? Math.max(k.lompat?.dari.y ?? 0, k.lompat?.ke.y ?? 0) : k.y;
      ctx.save();
      ctx.globalAlpha = 0.28;
      elips(ctx, pos.x, tanah - 1, k.state === 'lompat' ? 9 : 13, 2, '#1A1020');
      ctx.restore();
      ctx.drawImage(sprite.frame(anim, idx, k.arah === -1), left, top);

      if (k.state === 'tidur') {
        for (let i = 0; i < (gerak ? 2 : 1); i++) {
          const f = gerak ? (t * 0.4 + i * 0.5) % 1 : 0.2;
          gambarHuruf(
            ctx,
            Math.round(pos.x + 6 + f * 6),
            Math.round(top - 2 - f * 10),
            'z',
            '#F0E6CF',
          );
        }
      }
      if (k.state === 'reaksi') {
        const teks = 'MIAW!';
        const lebar = teks.length * 4 + 3;
        const bx = Math.round(pos.x - lebar / 2);
        const by = top - 14;
        kotak(ctx, bx - 1, by - 1, lebar + 2, 9, '#110F17');
        kotak(ctx, bx, by, lebar, 7, '#F0E6CF');
        kotak(ctx, Math.round(pos.x) - 1, by + 7, 3, 2, '#F0E6CF');
        for (let i = 0; i < teks.length; i++)
          gambarHuruf(ctx, bx + 2 + i * 4, by + 1, teks[i], '#110F17');
        const naik = Math.min(1, k.waktu / 1.2);
        const hx = Math.round(pos.x + 8);
        const hy = Math.round(by - 2 - naik * 10);
        HATI.forEach((baris, j) => {
          for (let i = 0; i < baris.length; i++)
            if (baris[i] === '#') kotak(ctx, hx + i, hy + j, 1, 1, '#C8564B');
        });
      }
    },
  };
}
