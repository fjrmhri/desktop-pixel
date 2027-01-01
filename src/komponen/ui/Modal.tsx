'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import Gulir from './Gulir';
import Ikon from './Ikon';
import gaya from './Modal.module.css';

interface Props {
  judul: string;
  lebar?: number;
  /** Laci di sisi kanan tanpa menutupi adegan. */
  samping?: boolean;
  onTutup: () => void;
  children: ReactNode;
}

const FOKUSABEL =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export default function Modal({ judul, lebar = 520, samping = false, onTutup, children }: Props) {
  const kotak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sebelumnya = document.activeElement as HTMLElement | null;
    const awal = kotak.current?.querySelector<HTMLElement>(FOKUSABEL);
    (awal ?? kotak.current)?.focus();
    return () => sebelumnya?.focus?.();
  }, []);

  function tekan(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onTutup();
      return;
    }
    if (e.key !== 'Tab' || !kotak.current) return;
    const daftar = Array.from(kotak.current.querySelectorAll<HTMLElement>(FOKUSABEL)).filter(
      (el) => el.getClientRects().length > 0,
    );
    if (daftar.length === 0) {
      e.preventDefault();
      return;
    }
    const pertama = daftar[0];
    const terakhir = daftar[daftar.length - 1];
    const aktif = document.activeElement;
    if (e.shiftKey && (aktif === pertama || aktif === kotak.current)) {
      e.preventDefault();
      terakhir.focus();
    } else if (!e.shiftKey && aktif === terakhir) {
      e.preventDefault();
      pertama.focus();
    }
  }

  return (
    <div
      className={samping ? `${gaya.overlay} ${gaya.samping}` : gaya.overlay}
      onKeyDown={tekan}
      onPointerDown={(e) => {
        if (samping && e.target === e.currentTarget) onTutup();
      }}
    >
      <div
        ref={kotak}
        className={`${gaya.kotak} kertas`}
        role="dialog"
        aria-modal="true"
        aria-label={judul}
        tabIndex={-1}
        style={{ width: `min(${lebar}px, calc(100vw - 24px))` }}
      >
        <div className={gaya.bar}>
          <span className={gaya.judul}>{judul}</span>
          <button type="button" className={gaya.tutup} aria-label="Tutup" onClick={onTutup}>
            <Ikon nama="tutup" />
          </button>
        </div>
        <Gulir className={gaya.isi}>{children}</Gulir>
      </div>
    </div>
  );
}
