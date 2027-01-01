const JUMLAH = 60;
const TITIK = Array.from({ length: JUMLAH }, (_, i) => {
  const sudut = (i / JUMLAH) * 2 * Math.PI - Math.PI / 2;
  return { x: 50 + 46 * Math.cos(sudut), y: 50 + 46 * Math.sin(sudut) };
});

/** Lingkaran titik yang padam mengikuti sisa waktu. */
export default function LingkaranTitik({
  rasio,
  className,
}: {
  rasio: number;
  className?: string;
}) {
  const nyala = Math.ceil(rasio * JUMLAH);
  return (
    <svg className={className} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      {TITIK.map(({ x, y }, i) => (
        <circle
          key={i}
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          r={i < nyala ? 1.7 : 0.7}
          opacity={i < nyala ? 1 : 0.4}
        />
      ))}
    </svg>
  );
}
