export type Baris = string[];

export interface Kotak {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export function kosong(lebar: number, tinggi: number): Baris {
  return Array.from({ length: tinggi }, () => '.'.repeat(lebar));
}

function keSel(baris: Baris): string[][] {
  return baris.map((b) => b.split(''));
}

function keBaris(sel: string[][]): Baris {
  return sel.map((r) => r.join(''));
}

export function tempatkan(
  sumber: Baris,
  lebar: number,
  tinggi: number,
  dx: number,
  dy: number,
): Baris {
  const sel = keSel(kosong(lebar, tinggi));
  sumber.forEach((b, y) => {
    for (let x = 0; x < b.length; x++) {
      const c = b[x];
      const tx = x + dx;
      const ty = y + dy;
      if (c === '.' || tx < 0 || ty < 0 || tx >= lebar || ty >= tinggi) continue;
      sel[ty][tx] = c;
    }
  });
  return keBaris(sel);
}

export function batasIsi(baris: Baris): Kotak {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -1;
  let y1 = -1;
  baris.forEach((b, y) => {
    for (let x = 0; x < b.length; x++) {
      if (b[x] === '.') continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  });
  return { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

export function geser(baris: Baris, k: Kotak, dx: number, dy: number): Baris {
  const lama = keSel(baris);
  const baru = keSel(baris);
  const tinggi = baris.length;
  const lebar = baris[0].length;
  for (let y = k.y0; y < k.y1; y++) {
    for (let x = k.x0; x < k.x1; x++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx < 0 || ty < 0 || tx >= lebar || ty >= tinggi) continue;
      baru[ty][tx] = lama[y][x];
    }
  }
  if (dy > 0) {
    for (let y = k.y0; y < Math.min(k.y0 + dy, k.y1); y++) {
      for (let x = k.x0; x < k.x1; x++) baru[y][x] = '.';
    }
  }
  return keBaris(baru);
}

export function warnai(baris: Baris, peta: Record<string, string>, k?: Kotak): Baris {
  return baris.map((b, y) =>
    b
      .split('')
      .map((c, x) => {
        if (k && (x < k.x0 || x >= k.x1 || y < k.y0 || y >= k.y1)) return c;
        return peta[c] ?? c;
      })
      .join(''),
  );
}

export function pasangPiksel(baris: Baris, x: number, y: number, c: string): Baris {
  if (y < 0 || y >= baris.length || x < 0 || x >= baris[y].length) return baris;
  const b = baris.slice();
  b[y] = b[y].slice(0, x) + c + b[y].slice(x + 1);
  return b;
}

export function cerminkanPita(baris: Baris, y0: number, y1: number): Baris {
  const k = batasIsi(baris.slice(y0, y1));
  if (!Number.isFinite(k.x0)) return baris;
  return baris.map((b, y) => {
    if (y < y0 || y >= y1) return b;
    const potong = b.slice(k.x0, k.x1).split('').reverse().join('');
    return b.slice(0, k.x0) + potong + b.slice(k.x1);
  });
}
