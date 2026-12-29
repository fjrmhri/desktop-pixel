import { garisPiksel, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { PALET } from '../palet';
import { bangunSprite } from '../sprite/format';
import { SPRITE_BUKU_JURNAL } from '../sprite/bukuJurnal';
import type { Konteks } from './konteks';

const WARNA_KODE = [PALET.tealTerang, PALET.emas, PALET.daun2, PALET.cahaya, PALET.teal3];

const POLA_KODE = Array.from({ length: 16 }, (_, i) => {
  const indent = (i * 7) % 3;
  const segmen = 1 + ((i * 5) % 3);
  return {
    indent,
    segmen: Array.from({ length: segmen }, (_, j) => ({
      lebar: 3 + ((i + j * 3) % 6),
      warna: WARNA_KODE[(i + j) % WARNA_KODE.length],
    })),
  };
});

export function buatPerabot() {
  const buku = bangunSprite(SPRITE_BUKU_JURNAL);

  function jamDinding(ctx: Ctx) {
    const [cx, cy] = MANIFEST.jamDinding.pusat;
    const d = new Date();
    const menit = d.getMinutes() + d.getSeconds() / 60;
    const jam = (d.getHours() % 12) + menit / 60;
    const am = (menit / 60) * Math.PI * 2;
    const aj = (jam / 12) * Math.PI * 2;
    garisPiksel(ctx, cx, cy, cx + Math.sin(am) * 5, cy - Math.cos(am) * 5, PALET.hitam);
    garisPiksel(ctx, cx, cy, cx + Math.sin(aj) * 3, cy - Math.cos(aj) * 3, PALET.hitam);
    kotak(ctx, cx - 1, cy - 1, 2, 2, PALET.merah);
    for (const [dx, dy] of [
      [0, -6],
      [6, 0],
      [0, 6],
      [-6, 0],
    ])
      kotak(ctx, cx + dx, cy + dy, 1, 1, PALET.abuUngu);
  }

  function layar(ctx: Ctx, { k, t }: Konteks) {
    const { x, y, w, h } = MANIFEST.laptop.layar;
    if (k.pose === 'kerja') {
      kotak(ctx, x, y, w, h, PALET.biruTua2);
      const geser = Math.floor(t * 5);
      for (let i = 0; i < 6; i++) {
        const baris = POLA_KODE[(i + Math.floor(geser / 3)) % POLA_KODE.length];
        const ly = y + 1 + i * 3 - (geser % 3);
        if (ly < y || ly + 2 > y + h) continue;
        let lx = x + 1 + baris.indent * 2;
        for (const s of baris.segmen) {
          kotak(ctx, lx, ly, Math.min(s.lebar, x + w - lx - 1), 1, s.warna);
          lx += s.lebar + 1;
        }
      }
    } else {
      kotak(ctx, x, y, w, h, PALET.biruTua1);
      const px = Math.abs(((t * 6) % ((w - 2) * 2)) - (w - 2));
      const py = Math.abs(((t * 4) % ((h - 2) * 2)) - (h - 2));
      kotak(ctx, x + px, y + py, 2, 2, PALET.teal1);
    }
  }

  function uapMug(ctx: Ctx, { k, t }: Konteks) {
    if (k.fase !== 'pagi') return;
    const { x, y, w } = MANIFEST.mug;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.6 + i / 3) % 1;
      ctx.globalAlpha = (1 - f) * 0.6;
      kotak(ctx, x + w / 2 - 1 + Math.sin(f * 6 + i) * 1.5, y - 2 - f * 8, 1, 2, '#F0E6CF');
    }
    ctx.restore();
  }

  return {
    gambar(ctx: Ctx, c: Konteks, hoverBuku: boolean, diKamar: boolean) {
      if (diKamar) jamDinding(ctx);
      layar(ctx, c);
      uapMug(ctx, c);
      const b = MANIFEST.bukuJurnal;
      ctx.drawImage(buku.frame('diam', 0), b.x, b.y);
      if (hoverBuku) {
        ctx.fillStyle = PALET.cahaya;
        ctx.fillRect(b.x, b.y, b.w, 1);
        ctx.fillRect(b.x, b.y + b.h - 1, b.w, 1);
        ctx.fillRect(b.x, b.y, 1, b.h);
        ctx.fillRect(b.x + b.w - 1, b.y, 1, b.h);
      }
    },
  };
}
