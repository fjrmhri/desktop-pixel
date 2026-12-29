import type { FaseWaktu, IdLatar, KategoriCuaca, KeadaanAdegan } from '@/tipe';
import { buatAcak, rentang } from '../acak';
import { buatKanvas, kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import type { KonfigLatar } from '../latar/daftar';
import { KONFIG_LATAR } from '../latar/daftar';
import KILAU from '../latar/kilau.json';
import { buatLangitLuas } from './langitLuas';
import { buatPartikel } from './partikel';
import type { Konteks } from './konteks';

type IdPemandangan = Exclude<IdLatar, 'kamar'>;

const FASE: FaseWaktu[] = ['pagi', 'siang', 'sore', 'malam'];

const REDUP: Partial<Record<KategoriCuaca, string>> = {
  berawan: '#D6D9E6',
  hujan: '#A9B2C8',
  badai: '#858DAA',
};

const WARNA_KILAU: Record<FaseWaktu, string> = {
  pagi: '#FFF4E4',
  siang: '#FFFFFF',
  sore: '#FFE3A8',
  malam: '#B8C8F0',
};

function muatGambar(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`gagal memuat ${src}`));
    img.src = src;
  });
}

export interface Pemandangan {
  konfig: KonfigLatar;
  depan: HTMLImageElement;
  perbarui: (c: Konteks) => void;
  gambar: (ctx: Ctx, c: Konteks) => void;
}

export async function muatPemandangan(id: IdPemandangan, seed: number): Promise<Pemandangan> {
  const konfig = KONFIG_LATAR[id];
  const [depan, ...perFase] = await Promise.all(
    ['depan', ...FASE].map((b) => muatGambar(`/aset/latar/${id}-${b}.png`)),
  );
  const langit = buatLangitLuas(konfig);
  const partikel = buatPartikel(konfig, seed);
  const acak = buatAcak(seed + 17);
  const kilau = (KILAU as unknown as Record<IdPemandangan, [number, number][]>)[id].map(
    ([x, y]) => ({ x, y, fase: rentang(acak, 0, 6.28), v: rentang(acak, 0.8, 2.2) }),
  );
  const cache = new Map<string, HTMLCanvasElement>();

  function latar(k: KeadaanAdegan): HTMLCanvasElement {
    const kunci = `${k.fase}:${k.kategori}`;
    const ada = cache.get(kunci);
    if (ada) return ada;
    const { lebar, tinggi } = MANIFEST.stage;
    const [kanvas, ctx] = buatKanvas(lebar, tinggi);
    const gambar = perFase[FASE.indexOf(k.fase)];
    ctx.drawImage(gambar, 0, 0);
    const redup = REDUP[k.kategori];
    if (redup) {
      ctx.globalCompositeOperation = 'multiply';
      kotak(ctx, 0, 0, lebar, tinggi, redup);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(gambar, 0, 0);
    }
    cache.set(kunci, kanvas);
    return kanvas;
  }

  function gambarKilau(ctx: Ctx, { k, t }: Konteks) {
    const kuat = k.kategori === 'cerah' ? 0.9 : k.kategori === 'berawan' ? 0.5 : 0.3;
    ctx.save();
    for (const p of kilau) {
      const n = Math.sin(t * p.v + p.fase);
      if (n < 0.45) continue;
      ctx.globalAlpha = kuat * (n - 0.45) * 1.8;
      const w = n > 0.85 ? 4 : 2;
      kotak(ctx, p.x + (4 - w) / 2, p.y, w, 1, WARNA_KILAU[k.fase]);
    }
    ctx.restore();
  }

  return {
    konfig,
    depan,
    perbarui(c) {
      langit.perbarui(c);
      partikel.perbarui(c);
    },
    gambar(ctx, c) {
      langit.gambarLangit(ctx, c.k);
      langit.gambarBenda(ctx, c);
      langit.gambarAwan(ctx, c);
      ctx.drawImage(latar(c.k), 0, 0);
      gambarKilau(ctx, c);
      partikel.gambar(ctx, c);
    },
  };
}
