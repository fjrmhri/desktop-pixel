export interface DaftarAset {
  ruangan: string | null;
  sampul: string[];
}

let janji: Promise<DaftarAset> | null = null;

function rapikan(json: unknown): DaftarAset {
  const d = (typeof json === 'object' && json !== null ? json : {}) as Partial<DaftarAset>;
  return {
    ruangan: typeof d.ruangan === 'string' ? d.ruangan : null,
    sampul: Array.isArray(d.sampul)
      ? d.sampul.filter((s): s is string => typeof s === 'string')
      : [],
  };
}

export function muatDaftarAset(): Promise<DaftarAset> {
  if (!janji) {
    janji = fetch('/aset/daftar-aset.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : {}))
      .then(rapikan)
      .catch(() => rapikan({}));
  }
  return janji;
}

export function berkasSampul(daftar: string[], genre: string, nomor: number): string | null {
  const milik = daftar.filter((s) => s.startsWith(`${genre}-`)).sort();
  if (milik.length === 0) return null;
  return `/aset/sampul/${milik[(Math.max(1, nomor) - 1) % milik.length]}`;
}
