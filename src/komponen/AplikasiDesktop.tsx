'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import KanvasAdegan from '@/adegan/KanvasAdegan';
import { useDebug } from '@/kait/useDebug';
import { useGantiLatar } from '@/kait/useGantiLatar';
import { useKeadaanAdegan } from '@/kait/useKeadaanAdegan';
import { usePemakaianLatar } from '@/kait/usePemakaianLatar';
import { usePomodoroLatar } from '@/kait/usePomodoroLatar';
import { KonteksViewport, useViewportState } from '@/kait/useViewport';
import { isiDataContohJikaPerlu } from '@/layanan/dataContoh';
import { pasangInfoSistem } from '@/layanan/infoSistem';
import { hentikanPemutar, muatDaftarMusik } from '@/layanan/pemutarMusik';
import { aturSuasana, guntur, hentikanSuasana } from '@/layanan/suasana';
import { mulaiPenjadwalCuaca } from '@/layanan/penjadwalCuaca';
import { pasangPelaporGalat } from '@/penyimpanan/penyimpananAman';
import { MAKS_CATATAN, useCatatan } from '@/penyimpanan/catatan';
import { useStatusMusik } from '@/penyimpanan/musik';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { useToast } from '@/penyimpanan/toast';
import LatarGambar, { AjakanGambar } from './LatarGambar';
import WidgetTetap from './tetap/WidgetTetap';
import BatasGalat from './ui/BatasGalat';
import Dok from './ui/Dok';
import Toast from './ui/Toast';
import CatatanTempel from './widget/CatatanTempel';
import GitHub from './widget/GitHub';
import Jam from './widget/Jam';
import Jurnal from './widget/Jurnal';
import Kalender from './widget/Kalender';
import Komputer from './widget/Komputer';
import Latar from './widget/Latar';
import Musik from './widget/Musik';
import Pengaturan from './widget/Pengaturan';
import Pomodoro from './widget/Pomodoro';
import Token from './widget/Token';
import Statistik from './widget/Statistik';
import Tugas from './widget/Tugas';
import { grupDari, tabTampil } from '@/logika/grup';
import { adaYangMenumpuk } from '@/logika/susunPanel';
import { tetapTerlihat } from '@/logika/widgetTetap';
import {
  JARAK_BAWAH,
  UKURAN_WIDGET,
  jepit,
  type AreaPanel,
  type StatusWidget,
} from '@/logika/tataLetak';
import gaya from './AplikasiDesktop.module.css';

function alihWidget() {
  const { widgetTersembunyi, ubah } = usePengaturan.getState();
  ubah({ widgetTersembunyi: !widgetTersembunyi });
}

function alihKunci() {
  const { tataTerkunci, ubah } = usePengaturan.getState();
  ubah({ tataTerkunci: !tataTerkunci });
  useToast
    .getState()
    .tampilkan(
      tataTerkunci ? 'Tata letak dibuka, panel bisa digeser.' : 'Tata letak dikunci.',
      undefined,
      'tata',
    );
}

function alihDok() {
  const { dokCiut, ubah } = usePengaturan.getState();
  ubah({ dokCiut: !dokCiut });
}

/** Isi Pantau melengkapi widget, jadi panelnya sebisa mungkin tidak menutupi widget yang tampil. */
const selaPantau = (widget: Record<string, StatusWidget>, area: AreaPanel) =>
  tetapTerlihat(usePengaturan.getState().widgetTetap, widget, area);

const PINTASAN: Record<string, () => void> = { h: alihWidget, k: alihKunci, d: alihDok };

export default function AplikasiDesktop() {
  const viewport = useViewportState();
  const siapkan = useTataLetak((s) => s.siapkan);
  const debug = useDebug();
  const keadaan = useKeadaanAdegan();
  usePomodoroLatar();
  usePemakaianLatar(viewport.ringkas);
  const pixel = usePengaturan((s) => s.jenisLatar === 'pixel');
  const gantiLatar = useGantiLatar(pixel && !keadaan.beku);
  const suasanaAktif = usePengaturan((s) => s.suasana);
  const volumeSuasana = usePengaturan((s) => s.volumeSuasana);

  useEffect(() => {
    aturSuasana({
      aktif: suasanaAktif && !keadaan.beku,
      volume: volumeSuasana,
      kategori: keadaan.kategori,
      intensitas: keadaan.intensitas,
      fase: keadaan.fase,
      anginKmh: keadaan.anginKmh,
    });
  }, [
    suasanaAktif,
    volumeSuasana,
    keadaan.beku,
    keadaan.kategori,
    keadaan.intensitas,
    keadaan.fase,
    keadaan.anginKmh,
  ]);

  // Adegan pixel membunyikan guntur bersama kilatnya; latar gambar tidak punya kilat.
  const badaiTanpaAdegan = !pixel && suasanaAktif && keadaan.kategori === 'badai';
  useEffect(() => {
    if (!badaiTanpaAdegan) return;
    let timer: ReturnType<typeof setTimeout>;
    const jadwalkan = () => {
      timer = setTimeout(
        () => {
          guntur();
          jadwalkan();
        },
        12_000 + Math.random() * 25_000,
      );
    };
    jadwalkan();
    return () => clearTimeout(timer);
  }, [badaiTanpaAdegan]);

  useEffect(() => pasangInfoSistem(), []);
  useEffect(() => () => hentikanSuasana(), []);
  const setOverridePose = usePomodoro((s) => s.setOverridePose);
  const namaKucing = usePengaturan((s) => s.namaKucing);
  const daftarCatatan = useCatatan((s) => s.daftar);
  const musikMemutar = useStatusMusik((s) => s.memutar);
  const tersembunyi = usePengaturan((s) => s.widgetTersembunyi);
  const [pengaturanTerbuka, setPengaturanTerbuka] = useState(false);

  useEffect(() => {
    pasangPelaporGalat((pesan) => useToast.getState().tampilkan(pesan));
    return () => pasangPelaporGalat(null);
  }, []);

  useEffect(() => {
    if (debug.cuaca) return;
    return mulaiPenjadwalCuaca();
  }, [debug.cuaca]);

  useEffect(() => {
    isiDataContohJikaPerlu();
    void muatDaftarMusik();
    return () => hentikanPemutar();
  }, []);

  const kunciCatatan = daftarCatatan.map((c) => c.id).join(',');
  useEffect(() => {
    siapkan(viewport, kunciCatatan ? kunciCatatan.split(',') : []);
  }, [siapkan, kunciCatatan, viewport]);

  const urutanRingkas = [
    <Jam key="jam" />,
    <Pomodoro key="pomodoro" />,
    <Musik key="musik" />,
    <Tugas key="tugas" />,
    <Kalender key="kalender" />,
    <Jurnal key="jurnal" />,
    <GitHub key="github" />,
    <Token key="token" />,
    <Statistik key="statistik" />,
    <Latar key="latar" onBerikutnya={gantiLatar} />,
    <Komputer key="komputer" />,
    ...daftarCatatan.map((c) => <CatatanTempel key={`catatan:${c.id}`} id={c.id} />),
  ];

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      const sasaran = e.target as HTMLElement;
      const aksi = PINTASAN[e.key.toLowerCase()];
      if (!aksi || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (sasaran.closest('input, textarea, select, [role="dialog"]')) return;
      aksi();
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, []);

  function catatanBaru() {
    const jumlah = useCatatan.getState().daftar.length;
    const id = useCatatan.getState().tambah();
    if (!id) return;
    const u = UKURAN_WIDGET.catatan;
    const { lebar: lw, tinggi: lt, dok } = viewport;
    const { x, y } = jepit(
      (lw - u.lebar) / 2 + 24 * jumlah,
      (lt - dok - u.tinggi) / 2 + 24 * jumlah,
      u.lebar,
      u.tinggi,
      false,
      lw,
      lt,
      dok,
    );
    const tata = useTataLetak.getState();
    tata.tambah(`catatan:${id}`, {
      xRel: x / lw,
      yRel: y / lt,
      lebar: u.lebar,
      tinggi: u.tinggi,
      terlihat: false,
      diciutkan: false,
    });
    bukaPanel(`catatan:${id}`);
  }

  function bukaPanel(id: string) {
    if (tersembunyi) alihWidget();
    const area = viewport.ringkas ? null : viewport;
    const tata = useTataLetak.getState();
    const grup = grupDari(id);
    const sudahTampil = grup ? tabTampil(tata.widget, grup) : tata.widget[id]?.terlihat;
    tata.buka(id, area, area && grup?.id === 'pantau' ? selaPantau(tata.widget, area) : undefined);
    const { widget } = useTataLetak.getState();
    if (area && !sudahTampil && widget[id] && adaYangMenumpuk(widget, id, area))
      useToast
        .getState()
        .tampilkan(
          'Tidak ada ruang kosong lagi.',
          usePengaturan.getState().tataTerkunci
            ? undefined
            : { label: 'Rapikan', jalankan: rapikan },
          'tata',
        );
  }

  function rapikan() {
    if (usePengaturan.getState().widgetTersembunyi) alihWidget();
    const tata = useTataLetak.getState();
    const pantau = tabTampil(tata.widget, grupDari('komputer')!);
    const sela = pantau && {
      id: pantau,
      hindari: selaPantau(
        { ...tata.widget, [pantau]: { ...tata.widget[pantau], terlihat: false } },
        viewport,
      ),
    };
    const urungkan = tata.rapikan(viewport, sela);
    useToast
      .getState()
      .tampilkan(
        urungkan ? 'Panel dirapikan.' : 'Layar terlalu kecil untuk panel yang terbuka.',
        urungkan ? { label: 'Urungkan', jalankan: urungkan } : undefined,
        'tata',
      );
  }

  function klikKarakter() {
    setOverridePose(keadaan.pose === 'kerja' ? 'istirahat' : 'kerja');
  }

  function klikBuku() {
    bukaPanel('jurnal');
  }

  return (
    <KonteksViewport.Provider value={viewport}>
      <div
        className={gaya.akar}
        data-ringkas={viewport.ringkas ? '1' : '0'}
        data-dok={viewport.posisiDok}
        style={
          {
            '--taskbar': `${viewport.taskbar}px`,
            '--jarak-bawah': `${JARAK_BAWAH}px`,
          } as CSSProperties
        }
        data-jenis-latar={pixel ? 'pixel' : 'gambar'}
        data-tema={keadaan.gelap ? 'gelap' : 'terang'}
      >
        {pixel ? (
          <KanvasAdegan
            keadaan={keadaan}
            namaKucing={namaKucing}
            musik={musikMemutar}
            onPetir={guntur}
            onKlikKarakter={klikKarakter}
            onKlikBuku={klikBuku}
          />
        ) : (
          <LatarGambar />
        )}
        {!debug.sembunyikanWidget && (
          <Dok
            catatanPenuh={daftarCatatan.length >= MAKS_CATATAN}
            onCatatanBaru={catatanBaru}
            tersembunyi={tersembunyi}
            onAlihWidget={alihWidget}
            onBukaPanel={bukaPanel}
            onRapikan={rapikan}
            onAlihKunci={alihKunci}
            onAlihDok={alihDok}
            onPengaturan={() => setPengaturanTerbuka(true)}
          />
        )}
        {!pixel && !debug.sembunyikanWidget && <AjakanGambar />}
        {!debug.sembunyikanWidget && !tersembunyi && !viewport.ringkas && (
          <WidgetTetap onBukaPanel={bukaPanel} />
        )}
        {debug.sembunyikanWidget || tersembunyi ? null : viewport.ringkas ? (
          <div className={gaya.panelRingkas}>
            {urutanRingkas.map((w) => (
              <BatasGalat key={w.key}>{w}</BatasGalat>
            ))}
          </div>
        ) : (
          urutanRingkas.map((w) => <BatasGalat key={w.key}>{w}</BatasGalat>)
        )}
        <Toast />
        {pengaturanTerbuka && <Pengaturan onTutup={() => setPengaturanTerbuka(false)} />}
      </div>
    </KonteksViewport.Provider>
  );
}
