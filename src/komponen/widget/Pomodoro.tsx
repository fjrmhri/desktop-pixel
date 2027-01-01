'use client';

import AngkaTitik from '@/komponen/ui/AngkaTitik';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Pilihan from '@/komponen/ui/Pilihan';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { useTimerFokus } from '@/kait/useTimerFokus';
import { formatSisa, jumlahSesi } from '@/logika/pomodoro';
import { tanggalLokal } from '@/logika/tanggal';
import { useTugas } from '@/penyimpanan/tugas';
import type { ModePomodoro } from '@/tipe';
import LingkaranTitik from './LingkaranTitik';
import { ukuranProps } from './ukuran';
import gaya from './Pomodoro.module.css';

const MODE: { id: ModePomodoro; label: string }[] = [
  { id: 'fokus', label: 'Fokus' },
  { id: 'istirahat', label: 'Istirahat' },
  { id: 'panjang', label: 'Panjang' },
];

export default function Pomodoro() {
  const { timer, sekarang, sisa, rasio, alih } = useTimerFokus();
  const { mode, berjalan, tugasFokusId, setTugasFokus } = timer;
  const daftarTugas = useTugas((s) => s.daftar);
  const tugasAktif = daftarTugas.filter((t) => !t.selesai);
  const tugasFokus = tugasAktif.find((t) => t.id === tugasFokusId);
  const sesi = jumlahSesi(timer, tanggalLokal(new Date(sekarang)));

  return (
    <BingkaiWidget id="pomodoro" judul="Fokus" {...ukuranProps('pomodoro')}>
      <div className={gaya.isi}>
        <Tab
          pilihan={MODE}
          aktif={mode}
          onPilih={timer.pilihMode}
          nonaktif={berjalan}
          label="Mode fokus"
        />
        <div className={gaya.tengah}>
          <LingkaranTitik className={gaya.lingkaran} rasio={rasio} />
          <div className={gaya.waktu} role="timer" aria-label="Sisa waktu">
            <AngkaTitik teks={formatSisa(sisa)} />
          </div>
        </div>
        <div className={gaya.tombol}>
          <Tombol varian="utama" onClick={alih}>
            {berjalan ? 'Jeda' : 'Mulai'}
          </Tombol>
          <Tombol onClick={timer.ulangTimer}>Ulang</Tombol>
          <span className={gaya.sesi}>
            {sesi} sesi hari ini{timer.modeUji && ' · mode uji'}
          </span>
        </div>
        <Pilihan
          label="Pilih tugas fokus"
          nilai={tugasFokus ? tugasFokus.id : ''}
          pilihan={[
            { id: '', label: 'Mau fokus ke apa?' },
            ...tugasAktif.map((t) => ({ id: t.id, label: t.teks })),
          ]}
          onUbah={(id) => setTugasFokus(id || null)}
        />
      </div>
    </BingkaiWidget>
  );
}
