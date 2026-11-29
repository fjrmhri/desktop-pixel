'use client';

import { useEffect, useState } from 'react';
import KanvasAdegan from '@/adegan/KanvasAdegan';
import { useDebug } from '@/kait/useDebug';
import { useKeadaanAdegan } from '@/kait/useKeadaanAdegan';
import { KonteksViewport, useViewportState } from '@/kait/useViewport';
import { mulaiPenjadwalCuaca } from '@/layanan/penjadwalCuaca';
import { pasangPelaporGalat } from '@/penyimpanan/penyimpananAman';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { useToast } from '@/penyimpanan/toast';
import BatasGalat from './ui/BatasGalat';
import Dok from './ui/Dok';
import Modal from './ui/Modal';
import Toast from './ui/Toast';
import Jam from './widget/Jam';
import Jurnal from './widget/Jurnal';
import Kalender from './widget/Kalender';
import Pomodoro from './widget/Pomodoro';
import Tugas from './widget/Tugas';
import gaya from './AplikasiDesktop.module.css';

export default function AplikasiDesktop() {
  const viewport = useViewportState();
  const siapkan = useTataLetak((s) => s.siapkan);
  const debug = useDebug();
  const keadaan = useKeadaanAdegan();
  const setOverridePose = usePomodoro((s) => s.setOverridePose);
  const namaKucing = usePengaturan((s) => s.namaKucing);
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
    siapkan(window.innerWidth, window.innerHeight, []);
  }, [siapkan]);

  const urutanRingkas = [
    <Jam key="jam" />,
    <Pomodoro key="pomodoro" />,
    <Tugas key="tugas" />,
    <Kalender key="kalender" />,
    <Jurnal key="jurnal" />,
  ];

  function klikKarakter() {
    setOverridePose(keadaan.pose === 'kerja' ? 'istirahat' : 'kerja');
  }

  function klikBuku() {
    const t = useTataLetak.getState();
    t.ubah('jurnal', { terlihat: true, diciutkan: false });
    t.depan('jurnal');
  }

  return (
    <KonteksViewport.Provider value={viewport}>
      <div className={gaya.akar} data-ringkas={viewport.ringkas ? '1' : '0'}>
        <KanvasAdegan
          keadaan={keadaan}
          namaKucing={namaKucing}
          onKlikKarakter={klikKarakter}
          onKlikBuku={klikBuku}
        />
        {!debug.sembunyikanWidget && (
          <Dok
            catatanPenuh={false}
            onCatatanBaru={() => {}}
            onPengaturan={() => setPengaturanTerbuka(true)}
          />
        )}
        {debug.sembunyikanWidget ? null : viewport.ringkas ? (
          <div className={gaya.panelRingkas}>
            {urutanRingkas.map((w) => (
              <BatasGalat key={w.key}>{w}</BatasGalat>
            ))}
          </div>
        ) : (
          urutanRingkas.map((w) => <BatasGalat key={w.key}>{w}</BatasGalat>)
        )}
        <Toast />
        {pengaturanTerbuka && (
          <Modal judul="PENGATURAN" onTutup={() => setPengaturanTerbuka(false)}>
            …
          </Modal>
        )}
      </div>
    </KonteksViewport.Provider>
  );
}
