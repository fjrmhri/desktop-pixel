'use client';

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useViewport } from '@/kait/useViewport';
import { jepit, kePiksel, TINGGI_DOK } from '@/logika/tataLetak';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import type { NamaIkon } from '@/adegan/sprite/ikon';
import Ikon from './Ikon';
import gaya from './BingkaiWidget.module.css';

interface Props {
  id: string;
  judul: string;
  ikon?: NamaIkon;
  warnaJudul: string;
  warnaLatar?: string;
  lebarAwal?: number;
  tinggiAwal?: number;
  minLebar: number;
  minTinggi: number;
  maksLebar: number;
  maksTinggi: number;
  dapatDiubahUkuran: boolean;
  /** Tanpa kertas dan bilah; isi melayang di atas pemandangan. */
  polos?: boolean;
  aksiTambahan?: ReactNode;
  onTutup?: () => void;
  labelTutup?: string;
  children: ReactNode;
}

interface Posisi {
  x: number;
  y: number;
}

interface Ukuran {
  lebar: number;
  tinggi: number;
}

const batasi = (n: number, min: number, maks: number) => Math.min(Math.max(n, min), maks);

export default function BingkaiWidget({
  id,
  judul,
  ikon,
  warnaJudul,
  warnaLatar,
  lebarAwal = 320,
  tinggiAwal = 240,
  minLebar,
  minTinggi,
  maksLebar,
  maksTinggi,
  dapatDiubahUkuran,
  polos = false,
  aksiTambahan,
  onTutup,
  labelTutup = 'Tutup',
  children,
}: Props) {
  const { lebar: lw, tinggi: lt, atas, ringkas } = useViewport();
  const status = useTataLetak((s) => s.widget[id]);
  const ubah = useTataLetak((s) => s.ubah);
  const pindah = useTataLetak((s) => s.pindah);
  const depan = useTataLetak((s) => s.depan);

  const [geser, setGeser] = useState<Posisi | null>(null);
  const [ukur, setUkur] = useState<Ukuran | null>(null);
  const mulaiGeser = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const mulaiUkur = useRef<{ px: number; py: number; lebar: number; tinggi: number } | null>(null);

  if (!status || !status.terlihat) return null;

  const diciutkan = status.diciutkan && !polos;
  const lebar = ukur?.lebar ?? status.lebar ?? lebarAwal;
  const tinggi = ukur?.tinggi ?? status.tinggi ?? tinggiAwal;
  const dasar = kePiksel(status, lw, lt);
  const aman = jepit(dasar.x, dasar.y, lebar, tinggi, diciutkan, lw, lt);
  const posisi = geser ?? aman;

  function jepitBaru(x: number, y: number) {
    return jepit(x, y, lebar, tinggi, diciutkan, lw, lt);
  }

  function mulaiTarik(e: PointerEvent<HTMLDivElement>) {
    if (ringkas || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    mulaiGeser.current = { px: e.clientX, py: e.clientY, x: posisi.x, y: posisi.y };
  }

  function tarik(e: PointerEvent<HTMLDivElement>) {
    const m = mulaiGeser.current;
    if (!m) return;
    setGeser(jepitBaru(m.x + e.clientX - m.px, m.y + e.clientY - m.py));
  }

  function lepasTarik(e: PointerEvent<HTMLDivElement>) {
    if (!mulaiGeser.current) return;
    const m = mulaiGeser.current;
    mulaiGeser.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    const akhir = jepitBaru(m.x + e.clientX - m.px, m.y + e.clientY - m.py);
    pindah(id, akhir.x, akhir.y, lw, lt);
    setGeser(null);
  }

  function tombolPanah(e: KeyboardEvent<HTMLDivElement>) {
    if (ringkas || e.target !== e.currentTarget) return;
    const langkah = e.shiftKey ? 32 : 8;
    const arah: Record<string, [number, number]> = {
      ArrowLeft: [-langkah, 0],
      ArrowRight: [langkah, 0],
      ArrowUp: [0, -langkah],
      ArrowDown: [0, langkah],
    };
    const d = arah[e.key];
    if (!d) return;
    e.preventDefault();
    const baru = jepitBaru(posisi.x + d[0], posisi.y + d[1]);
    pindah(id, baru.x, baru.y, lw, lt);
  }

  function mulaiUbahUkuran(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    mulaiUkur.current = { px: e.clientX, py: e.clientY, lebar, tinggi };
  }

  function hitungUkuran(e: PointerEvent<HTMLDivElement>): Ukuran | null {
    const m = mulaiUkur.current;
    if (!m) return null;
    const maksL = Math.min(maksLebar, Math.max(minLebar, lw - posisi.x));
    const maksT = Math.min(maksTinggi, Math.max(minTinggi, lt - TINGGI_DOK - posisi.y));
    return {
      lebar: batasi(m.lebar + e.clientX - m.px, minLebar, maksL),
      tinggi: batasi(m.tinggi + e.clientY - m.py, minTinggi, maksT),
    };
  }

  function seretUkuran(e: PointerEvent<HTMLDivElement>) {
    const u = hitungUkuran(e);
    if (u) setUkur(u);
  }

  function lepasUkuran(e: PointerEvent<HTMLDivElement>) {
    const u = hitungUkuran(e);
    mulaiUkur.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (u) ubah(id, { lebar: u.lebar, tinggi: u.tinggi });
    setUkur(null);
  }

  const seret = {
    onPointerDown: mulaiTarik,
    onPointerMove: tarik,
    onPointerUp: lepasTarik,
    onPointerCancel: lepasTarik,
  };
  const warnaKertas = { '--warna-kertas': warnaLatar } as CSSProperties;
  const gayaBingkai: CSSProperties = ringkas
    ? { height: diciutkan ? undefined : tinggi }
    : {
        left: posisi.x,
        top: atas + posisi.y,
        width: lebar,
        height: diciutkan ? undefined : tinggi,
        zIndex: status.z,
      };

  return (
    <section
      className={[gaya.bingkai, ringkas && gaya.ringkas, polos ? gaya.polos : 'kertas']
        .filter(Boolean)
        .join(' ')}
      style={{ ...gayaBingkai, ...warnaKertas }}
      data-widget={id}
      aria-label={judul}
      data-terang={warnaLatar ? '' : undefined}
      onPointerDownCapture={() => depan(id)}
    >
      <div
        className={gaya.bar}
        role="toolbar"
        aria-label={`Bilah judul ${judul}`}
        tabIndex={0}
        {...seret}
        onKeyDown={tombolPanah}
      >
        {!warnaLatar && (
          <span style={{ color: warnaJudul }}>
            <Ikon nama={ikon ?? (id as NamaIkon)} />
          </span>
        )}
        <span className={gaya.judul}>{judul}</span>
        <span className={gaya.aksi}>
          {aksiTambahan}
          {!polos && (
            <button
              type="button"
              className={gaya.tombolBar}
              aria-label={status.diciutkan ? 'Bentangkan' : 'Ciutkan'}
              title={status.diciutkan ? 'Bentangkan' : 'Ciutkan'}
              onClick={() => ubah(id, { diciutkan: !status.diciutkan })}
            >
              <Ikon nama="ciutkan" />
            </button>
          )}
          <button
            type="button"
            className={gaya.tombolBar}
            aria-label={labelTutup}
            title={labelTutup}
            onClick={() => (onTutup ? onTutup() : ubah(id, { terlihat: false }))}
          >
            <Ikon nama="tutup" />
          </button>
        </span>
      </div>
      {!diciutkan && (
        <div className={gaya.isi} {...(polos ? seret : {})}>
          {children}
        </div>
      )}
      {!diciutkan && dapatDiubahUkuran && !ringkas && (
        <div
          className={gaya.pegangan}
          aria-hidden="true"
          onPointerDown={mulaiUbahUkuran}
          onPointerMove={seretUkuran}
          onPointerUp={lepasUkuran}
          onPointerCancel={lepasUkuran}
        />
      )}
    </section>
  );
}
