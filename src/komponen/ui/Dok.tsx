'use client';

import { useCallback, useEffect, useState } from 'react';
import type { NamaIkon } from '@/adegan/sprite/ikon';
import type { IdWidget } from '@/tipe';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import Ikon from './Ikon';
import PilihLatarCepat from './PilihLatarCepat';
import gaya from './Dok.module.css';

const WIDGET: { id: IdWidget; label: string; ikon: NamaIkon; warna: string }[] = [
  { id: 'jam', label: 'Jam', ikon: 'jam', warna: 'var(--judul-jam)' },
  { id: 'kalender', label: 'Kalender', ikon: 'kalender', warna: 'var(--judul-kalender)' },
  { id: 'tugas', label: 'Tugas', ikon: 'tugas', warna: 'var(--judul-tugas)' },
  { id: 'pomodoro', label: 'Pomodoro', ikon: 'pomodoro', warna: 'var(--judul-pomodoro)' },
  { id: 'jurnal', label: 'Jurnal', ikon: 'jurnal', warna: 'var(--judul-jurnal)' },
  { id: 'musik', label: 'Musik', ikon: 'musik', warna: 'var(--judul-musik)' },
];

const JEDA_PUDAR_MS = 8000;

interface Props {
  catatanPenuh: boolean;
  onCatatanBaru: () => void;
  tersembunyi: boolean;
  onAlihWidget: () => void;
  onGantiLatar: () => void;
  onPengaturan: () => void;
}

export default function Dok({
  catatanPenuh,
  tersembunyi,
  onAlihWidget,
  onCatatanBaru,
  onGantiLatar,
  onPengaturan,
}: Props) {
  const [panelLatar, setPanelLatar] = useState(false);
  const tutupPanel = useCallback(() => setPanelLatar(false), []);
  const widget = useTataLetak((s) => s.widget);
  const ubah = useTataLetak((s) => s.ubah);
  const depan = useTataLetak((s) => s.depan);
  const [pudar, setPudar] = useState(false);
  const [layarPenuh, setLayarPenuh] = useState(false);

  useEffect(() => {
    let timer = setTimeout(() => setPudar(true), JEDA_PUDAR_MS);
    const aktif = () => {
      setPudar(false);
      clearTimeout(timer);
      timer = setTimeout(() => setPudar(true), JEDA_PUDAR_MS);
    };
    const peristiwa = ['mousemove', 'pointerdown', 'keydown', 'focusin'] as const;
    peristiwa.forEach((p) => window.addEventListener(p, aktif));
    return () => {
      clearTimeout(timer);
      peristiwa.forEach((p) => window.removeEventListener(p, aktif));
    };
  }, []);

  useEffect(() => {
    const ubahStatus = () => setLayarPenuh(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', ubahStatus);
    return () => document.removeEventListener('fullscreenchange', ubahStatus);
  }, []);

  function alihLayarPenuh() {
    try {
      const hasil = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
      hasil.catch(() => {});
    } catch {
      /* diabaikan */
    }
  }

  function alihWidget(id: IdWidget) {
    const s = widget[id];
    if (!s) return;
    if (tersembunyi) {
      onAlihWidget();
      ubah(id, { terlihat: true });
      depan(id);
    } else if (s.terlihat) ubah(id, { terlihat: false });
    else {
      ubah(id, { terlihat: true });
      depan(id);
    }
  }

  return (
    <nav
      className={gaya.dok}
      style={{ opacity: !pudar || panelLatar ? 1 : tersembunyi ? 0 : 0.25 }}
      aria-label="Dok"
    >
      {WIDGET.map((w) => {
        const aktif = !tersembunyi && (widget[w.id]?.terlihat ?? false);
        return (
          <button
            key={w.id}
            type="button"
            className={gaya.tombol}
            aria-label={w.label}
            aria-pressed={aktif}
            data-label={w.label}
            onClick={() => alihWidget(w.id)}
          >
            <Ikon nama={w.ikon} skala={2} />
            {aktif && <span className={gaya.garis} style={{ background: w.warna }} />}
          </button>
        );
      })}
      <button
        type="button"
        className={gaya.tombol}
        aria-label="Catatan baru"
        data-label={catatanPenuh ? 'Maksimal 12 catatan' : 'Catatan baru'}
        disabled={catatanPenuh}
        onClick={onCatatanBaru}
      >
        <Ikon nama="catatan" skala={2} />
        <span className={gaya.tambah}>
          <Ikon nama="tambah" />
        </span>
      </button>
      <span className={gaya.pemisah} aria-hidden="true" />
      <button
        type="button"
        className={gaya.tombol}
        aria-label={tersembunyi ? 'Tampilkan widget' : 'Sembunyikan widget'}
        data-label={tersembunyi ? 'Tampilkan widget (H)' : 'Sembunyikan widget (H)'}
        onClick={onAlihWidget}
      >
        <Ikon nama={tersembunyi ? 'mataTutup' : 'mata'} skala={2} />
      </button>
      <button
        type="button"
        className={gaya.tombol}
        aria-label="Ganti latar"
        data-label="Ganti latar"
        data-pemicu-latar
        aria-expanded={panelLatar}
        onClick={() => setPanelLatar((v) => !v)}
      >
        <Ikon nama="latar" skala={2} />
      </button>
      <button
        type="button"
        className={gaya.tombol}
        aria-label="Pengaturan"
        data-label="Pengaturan"
        onClick={onPengaturan}
      >
        <Ikon nama="pengaturan" skala={2} />
      </button>
      <button
        type="button"
        className={gaya.tombol}
        aria-label={layarPenuh ? 'Keluar layar penuh' : 'Layar penuh'}
        data-label={layarPenuh ? 'Keluar layar penuh' : 'Layar penuh'}
        onClick={alihLayarPenuh}
      >
        <Ikon nama={layarPenuh ? 'keluarLayarPenuh' : 'layarPenuh'} skala={2} />
      </button>
      {panelLatar && <PilihLatarCepat onBerikutnya={onGantiLatar} onTutup={tutupPanel} />}
    </nav>
  );
}
