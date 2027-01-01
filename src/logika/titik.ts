/** Angka 5x7 titik; titik dua dan koma cukup satu kolom. */
const ANGKA: Record<string, string[]> = {
  '0': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ':': ['.', '.', '#', '.', '#', '.', '.'],
  ',': ['.', '.', '.', '.', '.', '#', '#'],
};

export const TINGGI_TITIK = 7;

export interface SusunanTitik {
  lebar: number;
  nyala: [number, number][];
  padam: [number, number][];
}

/** Letak titik untuk teks berisi angka, titik dua, dan koma; karakter lain dilewati. */
export function susunTitik(teks: string): SusunanTitik {
  const hasil: SusunanTitik = { lebar: 0, nyala: [], padam: [] };
  for (const huruf of teks) {
    const pola = ANGKA[huruf];
    if (!pola) continue;
    if (hasil.lebar) hasil.lebar += 1;
    pola.forEach((baris, y) =>
      [...baris].forEach((t, x) =>
        (t === '#' ? hasil.nyala : hasil.padam).push([hasil.lebar + x, y]),
      ),
    );
    hasil.lebar += pola[0].length;
  }
  return hasil;
}

/** Jalur SVG berisi lingkaran berjari-jari `r` di tengah petak tiap titik. */
export function jalurTitik(titik: [number, number][], r: number): string {
  return titik
    .map(
      ([x, y]) =>
        `M${x + 0.5 - r} ${y + 0.5}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    )
    .join('');
}
