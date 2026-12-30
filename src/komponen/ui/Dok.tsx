'use client';

import { useCallback, useEffect, useState } from 'react';
import type { NamaIkon } from '@/adegan/sprite/ikon';
import { useLagu } from '@/kait/useLagu';
import { useViewport } from '@/kait/useViewport';
import { useTimerFokus } from '@/kait/useTimerFokus';
import { bukaGame } from '@/layanan/game';
import { alihPutar, berikut } from '@/layanan/pemutarMusik';
import { formatSisa } from '@/logika/pomodoro';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import type { IdWidget } from '@/tipe';
import Ikon from './Ikon';
import PanelSuasana from './PanelSuasana';
import Sampul from './Sampul';
import Tombol from './Tombol';
import gaya from './Dok.module.css';

const WIDGET: { id: IdWidget; label: string; ikon: NamaIkon }[] = [
  { id: 'jam', label: 'Jam', ikon: 'jam' },
  { id: 'kalender', label: 'Kalender', ikon: 'kalender' },
  { id: 'tugas', label: 'Tugas', ikon: 'tugas' },
  { id: 'jurnal', label: 'Jurnal', ikon: 'jurnal' },
  { id: 'pomodoro', label: 'Fokus', ikon: 'cangkir' },
  { id: 'statistik', label: 'Statistik', ikon: 'statistik' },
  { id: 'musik', label: 'Musik', ikon: 'musik' },
  { id: 'github', label: 'GitHub', ikon: 'github' },
  { id: 'token', label: 'Token', ikon: 'token' },
  { id: 'komputer', label: 'Komputer', ikon: 'komputer' },
];

const JEDA_PUDAR_MS = 8000;

interface Props {
  catatanPenuh: boolean;
  onCatatanBaru: () => void;
  tersembunyi: boolean;
  onAlihWidget: () => void;
  onGantiLatar: () => void;
  onBukaPanel: (id: IdWidget) => void;
  onRapikan: () => void;
  onAlihKunci: () => void;
  onAlihDok: () => void;
  onPengaturan: () => void;
}

function MusikMini() {
  const { genre, nomor, kosong, memutar, judul, artis } = useLagu();
  return (
    <div className={gaya.musik}>
      <Sampul genre={genre} nomor={nomor} className={gaya.sampul} />
      <span className={gaya.lagu}>
        <span title={judul}>{judul}</span>
        <small>{artis}</small>
      </span>
      <Tombol
        varian="ikon"
        disabled={kosong}
        aria-label={memutar ? 'Jeda musik' : 'Putar musik'}
        onClick={alihPutar}
      >
        <Ikon nama={memutar ? 'jeda' : 'putar'} />
      </Tombol>
      <Tombol
        varian="ikon"
        disabled={kosong}
        aria-label="Lagu berikutnya"
        onClick={() => berikut()}
      >
        <Ikon nama="berikut" />
      </Tombol>
    </div>
  );
}

function TimerMini() {
  const { timer, sisa, rasio, alih } = useTimerFokus();
  const nama = timer.mode === 'fokus' ? 'fokus' : 'istirahat';
  return (
    <button
      type="button"
      className={gaya.timer}
      data-berjalan={timer.berjalan}
      aria-label={`${timer.berjalan ? 'Jeda' : 'Mulai'} ${nama}, sisa ${formatSisa(sisa)}`}
      style={{ '--sisa': `${rasio * 100}%` } as React.CSSProperties}
      onClick={alih}
    >
      <Ikon nama={timer.berjalan ? 'jeda' : 'putar'} />
      <span>{formatSisa(sisa)}</span>
    </button>
  );
}

export default function Dok({
  catatanPenuh,
  tersembunyi,
  onAlihWidget,
  onCatatanBaru,
  onGantiLatar,
  onBukaPanel,
  onRapikan,
  onAlihKunci,
  onAlihDok,
  onPengaturan,
}: Props) {
  const [panelSuasana, setPanelSuasana] = useState(false);
  const tutupPanel = useCallback(() => setPanelSuasana(false), []);
  const { posisiDok: posisi, ringkas } = useViewport();
  const widget = useTataLetak((s) => s.widget);
  const ubah = useTataLetak((s) => s.ubah);
  const terkunci = usePengaturan((s) => s.tataTerkunci);
  const ciut = usePengaturan((s) => s.dokCiut);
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

  function alihPanel(id: IdWidget) {
    const s = widget[id];
    if (!s) return;
    if (s.terlihat && !tersembunyi) ubah(id, { terlihat: false });
    else onBukaPanel(id);
  }

  function ciutkanDok() {
    setPanelSuasana(false);
    onAlihDok();
  }

  const alat: {
    label: string;
    tip: string;
    ikon: NamaIkon;
    aksi: () => void;
    nonaktif?: boolean;
  }[] = [
    {
      label: tersembunyi ? 'Tampilkan panel' : 'Sembunyikan panel',
      tip: tersembunyi ? 'Tampilkan panel (H)' : 'Sembunyikan panel (H)',
      ikon: tersembunyi ? 'mataTutup' : 'mata',
      aksi: onAlihWidget,
    },
    // Panel di layar sempit sudah berderet dan tidak bisa bertumpuk.
    ...(ringkas
      ? []
      : [
          {
            label: 'Rapikan panel',
            tip: terkunci ? 'Tata letak sedang dikunci' : 'Rapikan panel',
            ikon: 'rapikan' as const,
            aksi: onRapikan,
            nonaktif: terkunci,
          },
          {
            label: terkunci ? 'Buka kunci tata letak' : 'Kunci tata letak',
            tip: terkunci ? 'Buka kunci tata letak (K)' : 'Kunci tata letak (K)',
            ikon: terkunci ? ('kunci' as const) : ('kunciBuka' as const),
            aksi: onAlihKunci,
          },
        ]),
    { label: 'Pengaturan', tip: 'Pengaturan', ikon: 'pengaturan', aksi: onPengaturan },
    {
      label: layarPenuh ? 'Keluar layar penuh' : 'Layar penuh',
      tip: layarPenuh ? 'Keluar layar penuh' : 'Layar penuh',
      ikon: layarPenuh ? 'keluarLayarPenuh' : 'layarPenuh',
      aksi: alihLayarPenuh,
    },
    { label: 'Ciutkan dok', tip: 'Ciutkan dok (D)', ikon: 'ciutkan', aksi: ciutkanDok },
  ];

  if (ciut)
    return (
      <nav
        className={gaya.dok}
        data-posisi={posisi}
        data-pudar={pudar}
        data-ciut="true"
        aria-label="Dok"
      >
        <button
          type="button"
          className={`${gaya.pembuka} kertas`}
          aria-label="Tampilkan dok"
          title="Tampilkan dok (D)"
          onClick={onAlihDok}
        >
          <Ikon nama={posisi === 'kanan' ? 'kiri' : 'menu'} skala={1.5} />
        </button>
      </nav>
    );

  return (
    <nav
      className={gaya.dok}
      data-posisi={posisi}
      data-pudar={pudar && !panelSuasana}
      aria-label="Dok"
    >
      <div className={`${gaya.papan} kertas`}>
        <MusikMini />
        <div className={gaya.menu}>
          {WIDGET.map((w) => (
            <button
              key={w.id}
              type="button"
              className={gaya.tombol}
              aria-pressed={!tersembunyi && (widget[w.id]?.terlihat ?? false)}
              onClick={() => alihPanel(w.id)}
            >
              <Ikon nama={w.ikon} skala={1.5} />
              <span>{w.label}</span>
            </button>
          ))}
          <button
            type="button"
            className={gaya.tombol}
            aria-label="Catatan baru"
            title={catatanPenuh ? 'Maksimal 12 catatan' : 'Catatan baru'}
            disabled={catatanPenuh}
            onClick={onCatatanBaru}
          >
            <Ikon nama="catatan" skala={1.5} />
            <span>Catatan</span>
          </button>
          <button
            type="button"
            className={gaya.tombol}
            data-pemicu-suasana
            aria-expanded={panelSuasana}
            onClick={() => setPanelSuasana((v) => !v)}
          >
            <Ikon nama="suasana" skala={1.5} />
            <span>Suasana</span>
          </button>
          <button
            type="button"
            className={gaya.tombol}
            aria-label="Buka game"
            title="Buka game"
            onClick={() => void bukaGame()}
          >
            <Ikon nama="game" skala={1.5} />
            <span>Game</span>
          </button>
        </div>
        <div className={gaya.alat}>
          <TimerMini />
          {alat.map((a) => (
            <Tombol
              key={a.ikon}
              varian="ikon"
              aria-label={a.label}
              title={a.tip}
              disabled={a.nonaktif}
              onClick={a.aksi}
            >
              <Ikon nama={a.ikon} />
            </Tombol>
          ))}
        </div>
      </div>
      {panelSuasana && (
        <PanelSuasana dok={posisi} onBerikutnya={onGantiLatar} onTutup={tutupPanel} />
      )}
    </nav>
  );
}
