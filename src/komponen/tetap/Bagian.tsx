import { jalurTitik } from '@/logika/titik';
import { PETAK } from '@/logika/widgetTetap';
import AngkaTitik from '@/komponen/ui/AngkaTitik';
import gaya from './WidgetTetap.module.css';

interface PropsKepala {
  judul: string;
  angka?: string | null;
  satuan?: string;
  children: React.ReactNode;
}

export function Kepala({ judul, angka, satuan, children }: PropsKepala) {
  return (
    <>
      <span className={gaya.judul}>{judul}</span>
      <span className={gaya.kepala}>
        {angka && <AngkaTitik className={gaya.angka} teks={angka} />}
        {satuan && <span className={gaya.satuan}>{satuan}</span>}
        {children}
      </span>
    </>
  );
}

export function Keterangan({ isi, kecil }: { isi: string; kecil: string }) {
  return (
    <span className={gaya.keterangan} title={`${isi}\n${kecil}`}>
      <span>{isi}</span>
      <small>{kecil}</small>
    </span>
  );
}

/** Jari-jari dan kepekatan titik padam, sama dengan petak jam. */
export const PADAM = { r: 0.1, pekat: 0.34 };
const JUMLAH_METER = 22;

export function Meter({ label, nilai, bagian }: { label: string; nilai: string; bagian: number }) {
  const nyala = Math.min(
    JUMLAH_METER,
    Math.max(bagian > 0 ? 1 : 0, Math.round(bagian * JUMLAH_METER)),
  );
  const titik = Array.from({ length: JUMLAH_METER }, (_, i): [number, number] => [i, 0]);
  return (
    <span className={gaya.meter}>
      <span className={gaya.barisMeter}>
        <span>{label}</span>
        <small>{nilai}</small>
      </span>
      <svg
        viewBox={`0 0 ${JUMLAH_METER} 1`}
        width={JUMLAH_METER * PETAK}
        height={PETAK}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={jalurTitik(titik.slice(0, nyala), 0.39)} />
        <path d={jalurTitik(titik.slice(nyala), PADAM.r)} opacity={PADAM.pekat} />
      </svg>
    </span>
  );
}
