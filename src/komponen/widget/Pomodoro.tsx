'use client';

import { useJam } from '@/kait/useJam';
import { mintaIzinJikaPerlu } from '@/layanan/notifikasi';
import { durasiMs, formatSisa, jumlahSesi, sisaSekarang } from '@/logika/pomodoro';
import { tanggalLokal } from '@/logika/tanggal';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { ambilKonfig, usePomodoro } from '@/penyimpanan/pomodoro';
import { useTugas } from '@/penyimpanan/tugas';
import type { ModePomodoro } from '@/tipe';
import { ukuranProps } from './ukuran';
import gaya from './Pomodoro.module.css';

const MODE: { id: ModePomodoro; label: string }[] = [
  { id: 'fokus', label: 'FOKUS' },
  { id: 'istirahat', label: 'ISTIRAHAT' },
  { id: 'panjang', label: 'PANJANG' },
];

const SEGMEN = 20;

export default function Pomodoro() {
  const sekarang = useJam(250);
  const mode = usePomodoro((s) => s.mode);
  const berjalan = usePomodoro((s) => s.berjalan);
  const sisaMs = usePomodoro((s) => s.sisaMs);
  const selesaiPada = usePomodoro((s) => s.selesaiPada);
  const sesiHariIni = usePomodoro((s) => s.sesiHariIni);
  const modeUji = usePomodoro((s) => s.modeUji);
  const tugasFokusId = usePomodoro((s) => s.tugasFokusId);
  const pilihMode = usePomodoro((s) => s.pilihMode);
  const mulaiTimer = usePomodoro((s) => s.mulaiTimer);
  const jedaTimer = usePomodoro((s) => s.jedaTimer);
  const ulangTimer = usePomodoro((s) => s.ulangTimer);
  const alihUji = usePomodoro((s) => s.alihUji);
  const setTugasFokus = usePomodoro((s) => s.setTugasFokus);
  const daftarTugas = useTugas((s) => s.daftar);

  const state = { mode, berjalan, sisaMs, selesaiPada, sesiHariIni, modeUji, tugasFokusId };
  const sisa = sisaSekarang(state, sekarang);
  const total = durasiMs(mode, ambilKonfig(), modeUji);
  const terisi = Math.min(SEGMEN, Math.max(0, Math.floor(SEGMEN * (1 - sisa / total))));
  const hariIni = tanggalLokal(new Date(sekarang));
  const tugasAktif = daftarTugas.filter((t) => !t.selesai);
  const tugasFokus = daftarTugas.find((t) => t.id === tugasFokusId && !t.selesai);

  function tekanMulai() {
    if (berjalan) {
      jedaTimer();
      return;
    }
    mintaIzinJikaPerlu();
    mulaiTimer();
  }

  return (
    <BingkaiWidget
      id="pomodoro"
      judul="POMODORO"
      warnaJudul="var(--judul-pomodoro)"
      {...ukuranProps('pomodoro')}
    >
      <div className={gaya.isi}>
        <Tab
          pilihan={MODE}
          aktif={mode}
          onPilih={pilihMode}
          nonaktif={berjalan}
          label="Mode Pomodoro"
        />
        <div className={gaya.waktu} role="timer" aria-label="Sisa waktu">
          {formatSisa(sisa)}
        </div>
        <div className={gaya.progres} data-mode={mode} aria-hidden="true">
          {Array.from({ length: SEGMEN }, (_, i) => (
            <span key={i} className={i < terisi ? `${gaya.segmen} ${gaya.penuh}` : gaya.segmen} />
          ))}
        </div>
        <div className={gaya.tombol}>
          <Tombol varian={berjalan ? 'biasa' : 'utama'} onClick={tekanMulai}>
            {berjalan ? 'JEDA' : 'MULAI'}
          </Tombol>
          <Tombol onClick={ulangTimer}>ULANG</Tombol>
        </div>
        <div className={gaya.tugas}>
          {tugasFokus
            ? `Fokus: ${tugasFokus.teks}`
            : mode === 'fokus'
              ? 'Siap fokus'
              : 'Waktunya istirahat'}
        </div>
        <select
          className={gaya.pilih}
          aria-label="Pilih tugas fokus"
          value={tugasFokus ? tugasFokus.id : ''}
          onChange={(e) => setTugasFokus(e.target.value || null)}
        >
          <option value="">Pilih tugas…</option>
          {tugasAktif.map((t) => (
            <option key={t.id} value={t.id}>
              {t.teks}
            </option>
          ))}
        </select>
        <div className={gaya.kaki}>
          <span>{jumlahSesi(state, hariIni)} sesi hari ini</span>
          <button type="button" className={gaya.uji} disabled={berjalan} onClick={alihUji}>
            {modeUji ? 'mode uji aktif — matikan' : 'coba mode uji (10 detik)'}
          </button>
        </div>
      </div>
    </BingkaiWidget>
  );
}
