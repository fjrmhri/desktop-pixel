'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import KanvasAdegan from '@/adegan/KanvasAdegan';
import { useDebug } from '@/kait/useDebug';
import { useGantiLatar } from '@/kait/useGantiLatar';
import { useKeadaanAdegan } from '@/kait/useKeadaanAdegan';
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
import BatasGalat from './ui/BatasGalat';
import Dok from './ui/Dok';
import Toast from './ui/Toast';
import CatatanTempel from './widget/CatatanTempel';
import GitHub from './widget/GitHub';
import Jam from './widget/Jam';
import Jurnal from './widget/Jurnal';
import Kalender from './widget/Kalender';
import Komputer from './widget/Komputer';
import Musik from './widget/Musik';
import Pengaturan from './widget/Pengaturan';
import Pomodoro from './widget/Pomodoro';
import Token from './widget/Token';
import Statistik from './widget/Statistik';
import Tugas from './widget/Tugas';
import { JARAK_BAWAH, UKURAN_WIDGET, jepit } from '@/logika/tataLetak';
import gaya from './AplikasiDesktop.module.css';

function alihWidget() {
  const { widgetTersembunyi, ubah } = usePengaturan.getState();
  ubah({ widgetTersembunyi: !widgetTersembunyi });
}

export default function AplikasiDesktop() {
  const viewport = useViewportState();
  const siapkan = useTataLetak((s) => s.siapkan);
  const debug = useDebug();
  const keadaan = useKeadaanAdegan();
  usePomodoroLatar();
  const gantiLatar = useGantiLatar(!keadaan.beku);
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
    <Komputer key="komputer" />,
    ...daftarCatatan.map((c) => <CatatanTempel key={`catatan:${c.id}`} id={c.id} />),
  ];

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      const sasaran = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.key.toLowerCase() !== 'h') return;
      if (sasaran.closest('input, textarea, select, [role="dialog"]')) return;
      alihWidget();
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, []);

  function catatanBaru() {
    if (tersembunyi) alihWidget();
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
      terlihat: true,
      diciutkan: false,
    });
  }

  function klikKarakter() {
    setOverridePose(keadaan.pose === 'kerja' ? 'istirahat' : 'kerja');
  }

  function klikBuku() {
    if (tersembunyi) alihWidget();
    const t = useTataLetak.getState();
    t.ubah('jurnal', { terlihat: true, diciutkan: false });
    t.depan('jurnal');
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
        data-tema={keadaan.gelap ? 'gelap' : 'terang'}
      >
        <KanvasAdegan
          keadaan={keadaan}
          namaKucing={namaKucing}
          musik={musikMemutar}
          onPetir={guntur}
          ekspor={debug.ekspor}
          onKlikKarakter={klikKarakter}
          onKlikBuku={klikBuku}
        />
        {!debug.sembunyikanWidget && (
          <Dok
            catatanPenuh={daftarCatatan.length >= MAKS_CATATAN}
            onCatatanBaru={catatanBaru}
            tersembunyi={tersembunyi}
            onAlihWidget={alihWidget}
            onGantiLatar={gantiLatar}
            onPengaturan={() => setPengaturanTerbuka(true)}
          />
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
