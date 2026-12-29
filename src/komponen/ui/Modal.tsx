'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import Ikon from './Ikon';
import gaya from './Modal.module.css';

interface Props {
  judul: string;
  warnaJudul?: string;
  lebar?: number;
  /** Isi mengatur jarak dan gulirannya sendiri. */
  rapat?: boolean;
  onTutup: () => void;
  children: ReactNode;
}

const FOKUSABEL =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export default function Modal({
  judul,
  warnaJudul = 'var(--judul-pengaturan)',
  lebar = 520,
  rapat = false,
  onTutup,
  children,
}: Props) {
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
    const daftar = Array.from(kotak.current.querySelectorAll<HTMLElement>(FOKUSABEL));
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
    <div className={gaya.overlay} onKeyDown={tekan}>
      <div
        ref={kotak}
        className={gaya.kotak}
        role="dialog"
        aria-modal="true"
        aria-label={judul}
        tabIndex={-1}
        style={{ width: `min(${lebar}px, calc(100vw - 24px))` }}
      >
        <div className={gaya.bar} style={{ background: warnaJudul }}>
          <span className={gaya.judul}>{judul}</span>
          <button type="button" className={gaya.tutup} aria-label="Tutup" onClick={onTutup}>
            <Ikon nama="tutup" />
          </button>
        </div>
        <div className={rapat ? `${gaya.isi} ${gaya.rapat}` : gaya.isi}>{children}</div>
      </div>
    </div>
  );
}
