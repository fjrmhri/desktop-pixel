import { IKON, type NamaIkon } from '@/adegan/sprite/ikon';

const cache = new Map<string, string>();

function bangunPath(nama: string): string {
  const ada = cache.get(nama);
  if (ada !== undefined) return ada;
  const baris = IKON[nama] ?? [];
  let d = '';
  baris.forEach((b, y) => {
    let x = 0;
    while (x < b.length) {
      if (b[x] === '#') {
        let n = 1;
        while (b[x + n] === '#') n++;
        d += `M${x} ${y}h${n}v1h-${n}z`;
        x += n;
      } else x++;
    }
  });
  cache.set(nama, d);
  return d;
}

interface Props {
  nama: NamaIkon;
  skala?: number;
}

export default function Ikon({ nama, skala = 1 }: Props) {
  const ukuran = 16 * skala;
  return (
    <svg
      viewBox="0 0 16 16"
      width={ukuran}
      height={ukuran}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flex: 'none' }}
    >
      <path d={bangunPath(nama)} fill="currentColor" />
    </svg>
  );
}
