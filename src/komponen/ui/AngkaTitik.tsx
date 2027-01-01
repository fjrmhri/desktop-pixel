import { jalurTitik, susunTitik, TINGGI_TITIK } from '@/logika/titik';

interface Props {
  teks: string;
  /** Tampilkan petak yang padam sebagai titik halus. */
  petak?: boolean;
  className?: string;
}

/** Angka yang disusun dari titik; tingginya diatur lewat CSS. */
export default function AngkaTitik({ teks, petak = false, className }: Props) {
  const { lebar, nyala, padam } = susunTitik(teks);
  return (
    <>
      <span className="tersembunyi">{teks}</span>
      <svg
        className={className}
        viewBox={`0 0 ${lebar} ${TINGGI_TITIK}`}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={jalurTitik(nyala, 0.43)} />
        {petak && <path d={jalurTitik(padam, 0.11)} opacity={0.3} />}
      </svg>
    </>
  );
}
