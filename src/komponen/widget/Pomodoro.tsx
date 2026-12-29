'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { useTimerFokus } from '@/kait/useTimerFokus';
import { formatSisa, jumlahSesi } from '@/logika/pomodoro';
import { tanggalLokal } from '@/logika/tanggal';
import { useTugas } from '@/penyimpanan/tugas';
import type { ModePomodoro } from '@/tipe';
import Cangkir from './Cangkir';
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
    <BingkaiWidget
      id="pomodoro"
      ikon="cangkir"
      judul="Fokus"
      warnaJudul="var(--judul-pomodoro)"
      {...ukuranProps('pomodoro')}
    >
      <div className={gaya.isi}>
        <Tab
          pilihan={MODE}
          aktif={mode}
          onPilih={timer.pilihMode}
          nonaktif={berjalan}
          label="Mode fokus"
        />
        <div className={gaya.tengah}>
          <Cangkir
            className={gaya.cangkir}
            mode={mode}
            rasio={rasio}
            mengepul={berjalan}
            waktu={sekarang}
          />
          <div className={gaya.kanan}>
            <div className={gaya.waktu} role="timer" aria-label="Sisa waktu">
              {formatSisa(sisa)}
            </div>
            <div className={gaya.tombol}>
              <Tombol varian="utama" onClick={alih}>
                {berjalan ? 'Jeda' : 'Mulai'}
              </Tombol>
              <Tombol onClick={timer.ulangTimer}>Ulang</Tombol>
            </div>
          </div>
        </div>
        <select
          aria-label="Pilih tugas fokus"
          value={tugasFokus ? tugasFokus.id : ''}
          onChange={(e) => setTugasFokus(e.target.value || null)}
        >
          <option value="">Mau fokus ke apa?</option>
          {tugasAktif.map((t) => (
            <option key={t.id} value={t.id}>
              {t.teks}
            </option>
          ))}
        </select>
        <div className={gaya.kaki}>
          {sesi} sesi hari ini{timer.modeUji && ' · mode uji'}
        </div>
      </div>
    </BingkaiWidget>
  );
}
