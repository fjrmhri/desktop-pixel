'use client';

import { useCallback, useEffect, useState } from 'react';
import { useViewport } from '@/kait/useViewport';
import { useTimerFokus } from '@/kait/useTimerFokus';
import { alihPutar } from '@/layanan/pemutarMusik';
import { bukaPowershell } from '@/layanan/powershell';
import { DAFTAR_GRUP, tabTampil, type Grup } from '@/logika/grup';
import { formatSisa } from '@/logika/pomodoro';
import { useStatusMusik } from '@/penyimpanan/musik';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import type { IdWidget } from '@/tipe';
import Ikon from './Ikon';
import MenuLainnya, { type ButirMenu } from './MenuLainnya';
import gaya from './Dok.module.css';

const JEDA_PUDAR_MS = 8000;

interface Props {
  catatanPenuh: boolean;
  onCatatanBaru: () => void;
  tersembunyi: boolean;
  onAlihWidget: () => void;
  onBukaPanel: (id: IdWidget) => void;
  onRapikan: () => void;
  onAlihKunci: () => void;
  onAlihDok: () => void;
  onPengaturan: () => void;
}

function SisaFokus() {
  const { sisa } = useTimerFokus();
  return formatSisa(sisa);
}

/** Nama tombol yang muncul saat disentuh. */
function Petunjuk({ teks }: { teks: string }) {
  return (
    <span className={gaya.petunjuk} aria-hidden="true">
      {teks}
    </span>
  );
}

export default function Dok({
  catatanPenuh,
  tersembunyi,
  onAlihWidget,
  onCatatanBaru,
  onBukaPanel,
  onRapikan,
  onAlihKunci,
  onAlihDok,
  onPengaturan,
}: Props) {
  const [menuLainnya, setMenuLainnya] = useState(false);
  const tutupMenu = useCallback(() => setMenuLainnya(false), []);
  const memutar = useStatusMusik((s) => s.memutar);
  const fokusBerjalan = usePomodoro((s) => s.berjalan);
  const { posisiDok: posisi, ringkas } = useViewport();
  const widget = useTataLetak((s) => s.widget);
  const ubah = useTataLetak((s) => s.ubah);
  const tab = useTataLetak((s) => s.tab);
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
    if (widget[id]?.terlihat && !tersembunyi) ubah(id, { terlihat: false });
    else onBukaPanel(id);
  }

  const terbuka = (grup: Grup) => (tersembunyi ? undefined : tabTampil(widget, grup));

  const musikDiLatar = memutar && (tersembunyi || !widget.musik?.terlihat);

  function ciutkanDok() {
    setMenuLainnya(false);
    onAlihDok();
  }

  const lainnya: ButirMenu[] = [
    {
      label: 'Catatan baru',
      tip: catatanPenuh ? 'Maksimal 12 catatan' : undefined,
      ikon: 'catatan',
      aksi: onCatatanBaru,
      nonaktif: catatanPenuh,
    },
    {
      label: 'Jam',
      ikon: 'jam',
      aksi: () => alihPanel('jam'),
      menyala: !tersembunyi && (widget.jam?.terlihat ?? false),
    },
    {
      label: 'Ganti latar',
      ikon: 'latar',
      aksi: () => alihPanel('latar'),
      menyala: !tersembunyi && (widget.latar?.terlihat ?? false),
    },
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
            tip: terkunci ? 'Tata letak sedang dikunci' : undefined,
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
    {
      label: layarPenuh ? 'Keluar layar penuh' : 'Layar penuh',
      ikon: layarPenuh ? 'keluarLayarPenuh' : 'layarPenuh',
      aksi: alihLayarPenuh,
    },
    { label: 'Pengaturan', ikon: 'pengaturan', aksi: onPengaturan },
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
          data-musik={musikDiLatar || undefined}
          aria-label="Tampilkan dok"
          title="Tampilkan dok (D)"
          onClick={onAlihDok}
        >
          <Ikon nama={posisi === 'kanan' ? 'kiri' : 'menu'} ukuran={17} />
        </button>
      </nav>
    );

  return (
    <nav
      className={gaya.dok}
      data-posisi={posisi}
      data-pudar={pudar && !menuLainnya}
      aria-label="Dok"
    >
      <div className={`${gaya.papan} kertas`}>
        <div className={gaya.menu}>
          {DAFTAR_GRUP.map((grup) => {
            const aktif = terbuka(grup);
            const bermusik = grup.id === 'musik' && musikDiLatar;
            return (
              <button
                key={grup.id}
                type="button"
                className={gaya.tombol}
                aria-label={grup.label}
                aria-pressed={Boolean(aktif)}
                data-musik={bermusik || undefined}
                onClick={() => alihPanel(aktif ?? tab[grup.id] ?? grup.tab[0].id)}
              >
                {grup.id === 'fokus' && fokusBerjalan ? (
                  <SisaFokus />
                ) : (
                  <Ikon nama={grup.ikon} ukuran={19} />
                )}
                <Petunjuk teks={bermusik ? `${grup.label} sedang diputar` : grup.label} />
              </button>
            );
          })}
          <button
            type="button"
            className={gaya.tombol}
            aria-label="Buka PowerShell admin"
            onClick={() => void bukaPowershell()}
          >
            <Ikon nama="terminal" ukuran={19} />
            <Petunjuk teks="PowerShell" />
          </button>
        </div>
        <div className={gaya.alat}>
          {memutar && (
            <button
              type="button"
              className={gaya.tombol}
              aria-label="Jeda musik"
              onClick={alihPutar}
            >
              <Ikon nama="jeda" ukuran={18} />
              <Petunjuk teks="Jeda musik" />
            </button>
          )}
          <button
            type="button"
            className={gaya.tombol}
            data-pemicu-lainnya
            aria-label="Lainnya"
            aria-expanded={menuLainnya}
            onClick={() => setMenuLainnya((v) => !v)}
          >
            <Ikon nama="menu" ukuran={19} />
            {!menuLainnya && <Petunjuk teks="Lainnya" />}
          </button>
          <button
            type="button"
            className={gaya.tombol}
            aria-label="Ciutkan dok"
            onClick={ciutkanDok}
          >
            <Ikon nama={posisi === 'kanan' ? 'kanan' : 'ciutkan'} ukuran={17} />
            <Petunjuk teks="Ciutkan dok" />
          </button>
        </div>
      </div>
      {menuLainnya && <MenuLainnya daftar={lainnya} onTutup={tutupMenu} />}
    </nav>
  );
}
