'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { useViewport } from '@/kait/useViewport';
import Gulir from './Gulir';
import Ikon from './Ikon';
import gaya from './Pilihan.module.css';

interface Props<T extends string> {
  label: string;
  nilai: T;
  pilihan: { id: T; label: string }[];
  onUbah: (id: T) => void;
  nonaktif?: boolean;
  className?: string;
}

const TINGGI_MAKS = 244;
const SELA = 4;

/**
 * Pengganti `<select>`. Daftar `<select>` digambar di jendela Windows tersendiri, sedangkan Lively
 * hanya mengirim klik ke jendela wallpaper, sehingga daftarnya harus menjadi bagian halaman.
 */
export default function Pilihan<T extends string>({
  label,
  nilai,
  pilihan,
  onUbah,
  nonaktif,
  className,
}: Props<T>) {
  const { atas, tinggi } = useViewport();
  const id = useId();
  const pemicu = useRef<HTMLButtonElement>(null);
  const daftar = useRef<HTMLDivElement>(null);
  const [induk, setInduk] = useState<HTMLElement | null>(null);
  const [tempat, setTempat] = useState<CSSProperties>({});
  const [sorot, setSorot] = useState(0);
  const terpilih = pilihan.findIndex((p) => p.id === nilai);
  const terbuka = induk !== null;

  function buka() {
    const tombol = pemicu.current;
    // Ditempel di luar area gulir agar tidak terpotong, tetapi tetap bergerak bersama panelnya.
    const wadah = tombol?.closest<HTMLElement>('[role="dialog"], [data-widget]');
    if (!tombol || !wadah || !pilihan.length) return;
    const t = tombol.getBoundingClientRect();
    const w = wadah.getBoundingClientRect();
    const ruangBawah = atas + tinggi - t.bottom - SELA;
    const ruangAtas = t.top - SELA * 2;
    const keBawah = ruangBawah >= Math.min(TINGGI_MAKS, pilihan.length * 34 + 10);
    const bawah = keBawah || ruangBawah >= ruangAtas;
    setTempat({
      left: t.left - w.left - wadah.clientLeft,
      width: t.width,
      maxHeight: Math.min(TINGGI_MAKS, bawah ? ruangBawah : ruangAtas),
      ...(bawah
        ? { top: t.bottom - w.top - wadah.clientTop + SELA }
        : { bottom: w.bottom - t.top - wadah.clientTop + SELA }),
    });
    setSorot(Math.max(0, terpilih));
    setInduk(wadah);
  }

  const tutup = () => setInduk(null);

  function pilih(i: number) {
    tutup();
    if (pilihan[i] && pilihan[i].id !== nilai) onUbah(pilihan[i].id);
  }

  useEffect(() => {
    if (!terbuka) return;
    const luar = (e: Event) => {
      const sasaran = e.target as Node;
      if (daftar.current?.contains(sasaran) || pemicu.current?.contains(sasaran)) return;
      setInduk(null);
    };
    const y = pemicu.current?.getBoundingClientRect().top;
    // Peristiwa gulir bisa datang terlambat, setelah panelnya berhenti bergerak.
    const gulir = (e: Event) => {
      if (pemicu.current?.getBoundingClientRect().top !== y) luar(e);
    };
    const opsi = { capture: true };
    window.addEventListener('pointerdown', luar, opsi);
    window.addEventListener('mousedown', luar, opsi);
    window.addEventListener('scroll', gulir, opsi);
    window.addEventListener('resize', luar, opsi);
    return () => {
      window.removeEventListener('pointerdown', luar, opsi);
      window.removeEventListener('mousedown', luar, opsi);
      window.removeEventListener('scroll', gulir, opsi);
      window.removeEventListener('resize', luar, opsi);
    };
  }, [terbuka]);

  useLayoutEffect(() => {
    if (terbuka)
      daftar.current?.querySelector('[data-sorot="1"]')?.scrollIntoView({ block: 'nearest' });
  }, [terbuka, sorot]);

  function tekan(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!terbuka) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      buka();
      return;
    }
    const akhir = pilihan.length - 1;
    const tujuan: Record<string, number> = {
      ArrowDown: Math.min(akhir, sorot + 1),
      ArrowUp: Math.max(0, sorot - 1),
      Home: 0,
      End: akhir,
    };
    if (e.key in tujuan) setSorot(tujuan[e.key]);
    else if (e.key === 'Enter' || e.key === ' ') pilih(sorot);
    else if (e.key === 'Escape') tutup();
    else if (e.key === 'Tab') return tutup();
    else if (e.key.length === 1) {
      const cocok = (i: number) =>
        pilihan[i % pilihan.length].label.toLowerCase().startsWith(e.key.toLowerCase());
      const i = pilihan.findIndex((_, n) => cocok(sorot + 1 + n));
      if (i >= 0) setSorot((sorot + 1 + i) % pilihan.length);
    } else return;
    e.preventDefault();
    // Escape di dalam dialog hanya menutup daftar ini.
    e.stopPropagation();
  }

  return (
    <>
      <button
        ref={pemicu}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={terbuka}
        aria-controls={terbuka ? id : undefined}
        aria-activedescendant={terbuka ? `${id}-${sorot}` : undefined}
        disabled={nonaktif}
        className={[gaya.pemicu, className].filter(Boolean).join(' ')}
        onClick={() => (terbuka ? tutup() : buka())}
        onKeyDown={tekan}
        onBlur={tutup}
      >
        <span>{pilihan[terpilih]?.label ?? ''}</span>
        <Ikon nama="ciutkan" />
      </button>
      {induk &&
        createPortal(
          <div
            ref={daftar}
            className={`${gaya.daftar} kertas`}
            style={tempat}
            // Fokus tetap di tombol supaya daftar tidak tertutup sebelum kliknya sampai.
            onMouseDown={(e) => e.preventDefault()}
          >
            <Gulir>
              <div id={id} role="listbox" aria-label={label} className={gaya.isi}>
                {pilihan.map((p, i) => (
                  <div
                    key={p.id}
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={i === terpilih}
                    data-sorot={i === sorot ? '1' : undefined}
                    title={p.label}
                    onPointerMove={() => setSorot(i)}
                    onClick={() => pilih(i)}
                  >
                    <span>{p.label}</span>
                    {i === terpilih && <Ikon nama="centang" />}
                  </div>
                ))}
              </div>
            </Gulir>
          </div>,
          induk,
        )}
    </>
  );
}
