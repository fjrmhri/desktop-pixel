'use client';

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useSeret } from '@/kait/useSeret';
import { useViewport } from '@/kait/useViewport';
import { statusTampil } from '@/logika/susunPanel';
import { jepit, kePiksel } from '@/logika/tataLetak';
import { usePengaturan } from '@/penyimpanan/pengaturan';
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
  /** Panel tetap di tempatnya walau tata letak tidak dikunci. */
  diam?: boolean;
  /** Tanpa kertas dan bilah; isi melayang di atas pemandangan. */
  polos?: boolean;
  aksiTambahan?: ReactNode;
  onTutup?: () => void;
  labelTutup?: string;
  children: ReactNode;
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
  diam = false,
  polos = false,
  aksiTambahan,
  onTutup,
  labelTutup = 'Tutup',
  children,
}: Props) {
  const { lebar: lw, tinggi: lt, atas, dok, ringkas } = useViewport();
  const tersimpan = useTataLetak((s) => s.widget[id]);
  const ubah = useTataLetak((s) => s.ubah);
  const pindah = useTataLetak((s) => s.pindah);
  const depan = useTataLetak((s) => s.depan);
  const terkunci = usePengaturan((s) => s.tataTerkunci);

  const [ukur, setUkur] = useState<Ukuran | null>(null);
  const bingkai = useRef<HTMLElement>(null);
  const seret = useSeret();

  if (!tersimpan || !tersimpan.terlihat) return null;
  const status = ringkas ? tersimpan : statusTampil(tersimpan);

  const bisaGeser = !ringkas && !diam && !terkunci;
  const diciutkan = status.diciutkan && !polos;
  const lebar = ukur?.lebar ?? status.lebar ?? lebarAwal;
  const tinggi = ukur?.tinggi ?? status.tinggi ?? tinggiAwal;
  const dasar = kePiksel(status, lw, lt);
  const posisi = jepit(dasar.x, dasar.y, lebar, tinggi, diciutkan, lw, lt, dok);

  function jepitBaru(x: number, y: number) {
    return jepit(x, y, lebar, tinggi, diciutkan, lw, lt, dok);
  }

  function mulaiTarik(e: MouseEvent<HTMLDivElement>) {
    if (!bisaGeser || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const el = bingkai.current;
    if (!el) return;
    // Transform tidak memicu tata letak dan cat ulang; posisi baru disimpan saat dilepas.
    el.style.willChange = 'transform';
    seret(e, {
      gerak: (dx, dy) => {
        const p = jepitBaru(posisi.x + dx, posisi.y + dy);
        el.style.transform = `translate(${p.x - posisi.x}px, ${p.y - posisi.y}px)`;
      },
      selesai: (dx, dy) => {
        const p = jepitBaru(posisi.x + dx, posisi.y + dy);
        el.style.transform = '';
        el.style.willChange = '';
        if (dx || dy) pindah(id, p.x, p.y, lw, lt);
      },
    });
  }

  function tombolPanah(e: KeyboardEvent<HTMLDivElement>) {
    if (!bisaGeser || e.target !== e.currentTarget) return;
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

  function mulaiUbahUkuran(e: MouseEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const maksL = Math.min(maksLebar, Math.max(minLebar, lw - posisi.x));
    const maksT = Math.min(maksTinggi, Math.max(minTinggi, lt - dok - posisi.y));
    const hitung = (dx: number, dy: number): Ukuran => ({
      lebar: batasi(lebar + dx, minLebar, maksL),
      tinggi: batasi(tinggi + dy, minTinggi, maksT),
    });
    seret(e, {
      gerak: (dx, dy) => setUkur(hitung(dx, dy)),
      selesai: (dx, dy) => {
        if (dx || dy) ubah(id, hitung(dx, dy));
        setUkur(null);
      },
    });
  }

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
      ref={bingkai}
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
        data-geser={bisaGeser}
        onPointerDown={mulaiTarik}
        onMouseDown={mulaiTarik}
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
      {!diciutkan && <div className={gaya.isi}>{children}</div>}
      {!diciutkan && dapatDiubahUkuran && !ringkas && !terkunci && (
        <div
          className={gaya.pegangan}
          aria-hidden="true"
          onPointerDown={mulaiUbahUkuran}
          onMouseDown={mulaiUbahUkuran}
        />
      )}
    </section>
  );
}
