'use client';

import { useEffect, useRef } from 'react';
import { DAFTAR_LATAR, NAMA_LATAR } from '@/adegan/latar/daftar';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import Tombol from './Tombol';
import gaya from './PilihLatarCepat.module.css';

interface Props {
  onBerikutnya: () => void;
  onTutup: () => void;
}

/** Panel kecil di atas dok untuk memilih latar langsung dari gambarnya. */
export default function PilihLatarCepat({ onBerikutnya, onTutup }: Props) {
  const latar = usePengaturan((s) => s.latar);
  const ubah = usePengaturan((s) => s.ubah);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    const luar = (e: PointerEvent) => {
      const sasaran = e.target as HTMLElement;
      if (!panel.current?.contains(sasaran) && !sasaran.closest('[data-pemicu-latar]')) onTutup();
    };
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onTutup();
      document.querySelector<HTMLElement>('[data-pemicu-latar]')?.focus();
    };
    window.addEventListener('pointerdown', luar);
    window.addEventListener('keydown', tekan);
    return () => {
      window.removeEventListener('pointerdown', luar);
      window.removeEventListener('keydown', tekan);
    };
  }, [onTutup]);

  return (
    <div ref={panel} className={gaya.panel} role="group" aria-label="Pilih latar">
      <div className={gaya.daftar}>
        {DAFTAR_LATAR.map((id) => (
          <button
            key={id}
            type="button"
            className={gaya.pilihan}
            aria-pressed={id === latar}
            onClick={() => ubah({ latar: id, latarSejak: Date.now() })}
          >
            <span
              className={`${gaya.gambar} piksel`}
              style={{ backgroundImage: `url(/aset/latar/${id}-kecil.png)` }}
            />
            <span className={gaya.nama}>{NAMA_LATAR[id]}</span>
          </button>
        ))}
      </div>
      <Tombol className={gaya.berikutnya} onClick={onBerikutnya}>
        Latar berikutnya
      </Tombol>
    </div>
  );
}
