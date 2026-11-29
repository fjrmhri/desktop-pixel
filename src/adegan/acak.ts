export type Acak = () => number;

export function buatAcak(seed: number): Acak {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rentang(acak: Acak, min: number, maks: number): number {
  return min + acak() * (maks - min);
}

export function bulat(acak: Acak, min: number, maks: number): number {
  return Math.floor(rentang(acak, min, maks + 1));
}
