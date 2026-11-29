export interface SpriteGrid {
  lebar: number;
  tinggi: number;
  palet: Record<string, string>;
  animasi: Record<
    string,
    {
      fps: number;
      frame: string[][];
      anchor?: Record<string, [number, number]>[];
    }
  >;
}

export type SumberSprite =
  | { jenis: 'grid'; grid: SpriteGrid }
  | {
      jenis: 'gambar';
      src: string;
      frameW: number;
      frameH: number;
      animasi: Record<string, { fps: number; baris: number; jumlah: number }>;
    };

export function validasiGrid(grid: SpriteGrid): string[] {
  const galat: string[] = [];
  for (const [nama, anim] of Object.entries(grid.animasi)) {
    anim.frame.forEach((frame, i) => {
      if (frame.length !== grid.tinggi) {
        galat.push(`${nama}[${i}]: jumlah baris ${frame.length} != ${grid.tinggi}`);
      }
      frame.forEach((baris, y) => {
        if (baris.length !== grid.lebar) {
          galat.push(`${nama}[${i}] baris ${y}: panjang ${baris.length} != ${grid.lebar}`);
        }
        for (const c of baris) {
          if (c !== '.' && !(c in grid.palet)) {
            galat.push(`${nama}[${i}] baris ${y}: karakter '${c}' tidak ada di palet`);
            break;
          }
        }
      });
    });
    if (anim.anchor && anim.anchor.length !== anim.frame.length) {
      galat.push(
        `${nama}: jumlah anchor ${anim.anchor.length} != jumlah frame ${anim.frame.length}`,
      );
    }
  }
  return galat;
}

export class Papan {
  readonly lebar: number;
  readonly tinggi: number;
  private sel: string[][];

  constructor(lebar: number, tinggi: number) {
    this.lebar = lebar;
    this.tinggi = tinggi;
    this.sel = Array.from({ length: tinggi }, () => Array<string>(lebar).fill('.'));
  }

  titik(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.lebar && y < this.tinggi) this.sel[y][x] = c;
    return this;
  }

  ambil(x: number, y: number): string {
    if (x < 0 || y < 0 || x >= this.lebar || y >= this.tinggi) return '.';
    return this.sel[y][x];
  }

  kotak(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.titik(x + i, y + j, c);
    return this;
  }

  elips(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = 0; y < this.tinggi; y++) {
      for (let x = 0; x < this.lebar; x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.sel[y][x] = c;
      }
    }
    return this;
  }

  garisLuar(c: string) {
    const tambah: [number, number][] = [];
    for (let y = 0; y < this.tinggi; y++) {
      for (let x = 0; x < this.lebar; x++) {
        if (this.sel[y][x] !== '.') continue;
        if (
          this.ambil(x - 1, y) !== '.' ||
          this.ambil(x + 1, y) !== '.' ||
          this.ambil(x, y - 1) !== '.' ||
          this.ambil(x, y + 1) !== '.'
        ) {
          tambah.push([x, y]);
        }
      }
    }
    for (const [x, y] of tambah) this.sel[y][x] = c;
    return this;
  }

  baris(): string[] {
    return this.sel.map((b) => b.join(''));
  }
}

interface FrameTerbangun {
  normal: HTMLCanvasElement;
  cermin: HTMLCanvasElement | null;
}

export interface SpriteTerbangun {
  lebar: number;
  tinggi: number;
  jumlahFrame(nama: string): number;
  fps(nama: string): number;
  frame(nama: string, indeks: number, cermin?: boolean): HTMLCanvasElement;
  anchor(nama: string, indeks: number, kunci: string, cermin?: boolean): [number, number] | null;
}

function warnaKeRgba(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

export function bangunSprite(grid: SpriteGrid): SpriteTerbangun {
  const cache = new Map<string, FrameTerbangun>();

  function bangunFrame(nama: string, indeks: number): FrameTerbangun {
    const kunci = `${nama}:${indeks}`;
    const ada = cache.get(kunci);
    if (ada) return ada;
    const anim = grid.animasi[nama];
    const baris = anim.frame[indeks % anim.frame.length];
    const kanvas = document.createElement('canvas');
    kanvas.width = grid.lebar;
    kanvas.height = grid.tinggi;
    const ctx = kanvas.getContext('2d')!;
    const data = ctx.createImageData(grid.lebar, grid.tinggi);
    baris.forEach((b, y) => {
      for (let x = 0; x < grid.lebar; x++) {
        const c = b[x];
        if (c === '.') continue;
        const hex = grid.palet[c];
        if (!hex) continue;
        const [r, g, bl] = warnaKeRgba(hex);
        const i = (y * grid.lebar + x) * 4;
        data.data[i] = r;
        data.data[i + 1] = g;
        data.data[i + 2] = bl;
        data.data[i + 3] = 255;
      }
    });
    ctx.putImageData(data, 0, 0);
    const hasil = { normal: kanvas, cermin: null };
    cache.set(kunci, hasil);
    return hasil;
  }

  return {
    lebar: grid.lebar,
    tinggi: grid.tinggi,
    jumlahFrame: (nama) => grid.animasi[nama].frame.length,
    fps: (nama) => grid.animasi[nama].fps,
    frame(nama, indeks, cermin = false) {
      const f = bangunFrame(nama, indeks);
      if (!cermin) return f.normal;
      if (!f.cermin) {
        const k = document.createElement('canvas');
        k.width = grid.lebar;
        k.height = grid.tinggi;
        const ctx = k.getContext('2d')!;
        ctx.translate(grid.lebar, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(f.normal, 0, 0);
        f.cermin = k;
      }
      return f.cermin;
    },
    anchor(nama, indeks, kunci, cermin = false) {
      const a = grid.animasi[nama].anchor?.[indeks % grid.animasi[nama].frame.length]?.[kunci];
      if (!a) return null;
      return cermin ? [grid.lebar - 1 - a[0], a[1]] : [a[0], a[1]];
    },
  };
}
