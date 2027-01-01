'use client';

import type { ReactNode } from 'react';
import { useGulir } from '@/kait/useGulir';
import gaya from './Gulir.module.css';

interface Props {
  className?: string;
  children: ReactNode;
}

/** Area gulir yang bisa diseret; mengisi sisa ruang pada induk `flex`. */
export default function Gulir({ className, children }: Props) {
  const { area, bilah, jempol, tarikIsi, tarikBilah, tahanKlik } = useGulir();
  return (
    <div className={gaya.wadah}>
      <div
        ref={area}
        className={[gaya.area, className].filter(Boolean).join(' ')}
        data-gulir
        onPointerDown={tarikIsi}
        onMouseDown={tarikIsi}
        onClickCapture={tahanKlik}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>
      <div
        ref={bilah}
        hidden
        className={gaya.bilah}
        data-bilah-gulir
        aria-hidden="true"
        onPointerDown={tarikBilah}
        onMouseDown={tarikBilah}
      >
        <div ref={jempol} className={gaya.jempol} />
      </div>
    </div>
  );
}
