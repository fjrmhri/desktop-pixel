'use client';

import { useEffect, useRef } from 'react';
import type { NamaIkon } from '@/adegan/sprite/ikon';
import Ikon from './Ikon';
import gaya from './Dok.module.css';

export interface ButirMenu {
  label: string;
  tip?: string;
  ikon: NamaIkon;
  aksi: () => void;
  nonaktif?: boolean;
  /** Bernilai bila butir ini menyalakan atau mematikan sesuatu. */
  menyala?: boolean;
}

interface Props {
  daftar: ButirMenu[];
  onTutup: () => void;
}

const fokuskanPemicu = () => document.querySelector<HTMLElement>('[data-pemicu-lainnya]')?.focus();

export default function MenuLainnya({ daftar, onTutup }: Props) {
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    menu.current?.querySelector('button')?.focus();
    const luar = (e: PointerEvent) => {
      const sasaran = e.target as HTMLElement;
      if (!menu.current?.contains(sasaran) && !sasaran.closest('[data-pemicu-lainnya]')) onTutup();
    };
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onTutup();
      fokuskanPemicu();
    };
    window.addEventListener('pointerdown', luar);
    window.addEventListener('keydown', tekan);
    return () => {
      window.removeEventListener('pointerdown', luar);
      window.removeEventListener('keydown', tekan);
    };
  }, [onTutup]);

  return (
    <div ref={menu} className={`${gaya.lainnya} kertas`} role="group" aria-label="Menu lainnya">
      {daftar.map((b) => (
        <button
          key={b.ikon}
          type="button"
          title={b.tip}
          disabled={b.nonaktif}
          aria-pressed={b.menyala}
          onClick={() => {
            // Dialog Pengaturan mengembalikan fokus ke elemen yang terfokus saat dibuka.
            fokuskanPemicu();
            onTutup();
            b.aksi();
          }}
        >
          <Ikon nama={b.ikon} />
          <span>{b.label}</span>
          {b.menyala && <Ikon nama="centang" />}
        </button>
      ))}
    </div>
  );
}
