'use client';

import { useEffect, useRef, type MouseEvent as PeristiwaReact } from 'react';
import { useSeret } from './useSeret';

/** Gerak sekecil ini dianggap klik, bukan seretan. */
const AMBANG_SERET = 6;
const BUKAN_SERETAN = 'input, textarea, select';

const bisaGulir = (el: Element) => el.scrollHeight > el.clientHeight + 1;

/** Area gulir terdalam yang isinya masih berlebih; area di luarnya tidak ikut bergerak. */
function areaTerdekat(dari: Element): Element | null {
  const area = dari.closest('[data-gulir]');
  if (!area || bisaGulir(area)) return area;
  return area.parentElement && areaTerdekat(area.parentElement);
}

/**
 * Lively tidak meneruskan roda tetikus ke halaman, jadi isi panel juga bisa digulir dengan
 * menyeret isinya atau menyeret bilah di sisi kanannya.
 */
export function useGulir() {
  const area = useRef<HTMLDivElement>(null);
  const bilah = useRef<HTMLDivElement>(null);
  const jempol = useRef<HTMLDivElement>(null);
  const seret = useSeret();
  const habisDiseret = useRef(false);

  useEffect(() => {
    const el = area.current;
    const jalur = bilah.current;
    if (!el || !jalur) return;
    const perbarui = () => {
      jalur.hidden = !bisaGulir(el);
      if (jalur.hidden || !jempol.current) return;
      const bagian = el.clientHeight / el.scrollHeight;
      const tinggi = Math.max(28, jalur.clientHeight * bagian);
      const maju = el.scrollTop / (el.scrollHeight - el.clientHeight);
      jempol.current.style.height = `${tinggi}px`;
      jempol.current.style.transform = `translateY(${maju * (jalur.clientHeight - tinggi)}px)`;
    };
    const ukuran = new ResizeObserver(perbarui);
    const amati = () => {
      ukuran.disconnect();
      for (const e of [el, ...el.children]) ukuran.observe(e);
    };
    const anak = new MutationObserver(amati);
    anak.observe(el, { childList: true });
    amati();
    el.addEventListener('scroll', perbarui, { passive: true });
    return () => {
      ukuran.disconnect();
      anak.disconnect();
      el.removeEventListener('scroll', perbarui);
    };
  }, []);

  function tarikIsi(e: PeristiwaReact) {
    const el = area.current;
    const sasaran = e.target as Element;
    habisDiseret.current = false;
    if (!el || e.button !== 0 || sasaran.closest(BUKAN_SERETAN)) return;
    // Layar sentuh sudah punya gulir bawaan.
    if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType === 'touch') return;
    if (!bisaGulir(el) || areaTerdekat(sasaran) !== el) return;
    const awal = el.scrollTop;
    seret(e, {
      gerak: (_dx, dy) => {
        if (!habisDiseret.current) {
          if (Math.abs(dy) < AMBANG_SERET) return;
          habisDiseret.current = true;
          el.dataset.menyeret = '';
          getSelection()?.removeAllRanges();
        }
        el.scrollTop = awal - dy;
      },
      selesai: () => delete el.dataset.menyeret,
    });
  }

  function tarikBilah(e: PeristiwaReact) {
    const el = area.current;
    const jalur = bilah.current;
    const j = jempol.current;
    if (!el || !jalur || !j || e.button !== 0) return;
    e.preventDefault();
    const ruang = jalur.clientHeight - j.offsetHeight;
    const isi = el.scrollHeight - el.clientHeight;
    if (ruang <= 0) return;
    if (!j.contains(e.target as Node)) {
      const y = e.clientY - jalur.getBoundingClientRect().top - j.offsetHeight / 2;
      el.scrollTop = (y / ruang) * isi;
    }
    const awal = el.scrollTop;
    seret(e, {
      gerak: (_dx, dy) => {
        el.scrollTop = awal + (dy / ruang) * isi;
      },
      selesai: () => {},
    });
  }

  function tahanKlik(e: PeristiwaReact) {
    // Klik dari keyboard tidak punya hitungan dan tidak pernah berasal dari seretan.
    if (!habisDiseret.current || e.detail === 0) return;
    habisDiseret.current = false;
    e.preventDefault();
    e.stopPropagation();
  }

  return { area, bilah, jempol, tarikIsi, tarikBilah, tahanKlik };
}
