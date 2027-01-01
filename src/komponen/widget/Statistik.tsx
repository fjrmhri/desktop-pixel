'use client';

import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import AngkaTitik from '@/komponen/ui/AngkaTitik';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Tab from '@/komponen/ui/Tab';
import { useJam } from '@/kait/useJam';
import {
  formatDurasi,
  rentangHari,
  segmenFokus,
  streakSekarang,
  streakTerpanjang,
  tambahSegmen,
} from '@/logika/statistik';
import {
  NAMA_BULAN_SINGKAT,
  NAMA_HARI,
  formatTanggalSingkat,
  tanggalLokal,
  uraiTanggal,
} from '@/logika/tanggal';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { useStatistik } from '@/penyimpanan/statistik';
import { ukuranProps } from './ukuran';
import gaya from './Statistik.module.css';

type Rentang = '7' | '30';

const RENTANG: { id: Rentang; label: string }[] = [
  { id: '7', label: '7 hari' },
  { id: '30', label: '30 hari' },
];

interface PropsGrafik {
  judul: string;
  total: string;
  puncak: string;
  nilai: number[];
  terpilih: number;
}

function Grafik({ judul, total, puncak, nilai, terpilih }: PropsGrafik) {
  const maks = Math.max(...nilai);
  return (
    <div className={gaya.grafik}>
      <div className={gaya.kepala}>
        <span>{judul}</span>
        <strong>{total}</strong>
      </div>
      <div className={gaya.batang}>
        {maks > 0 && <small className={gaya.puncak}>{puncak}</small>}
        {nilai.map((n, i) => (
          <span key={i} className={gaya.kolom} data-indeks={i} data-terpilih={i === terpilih}>
            {n > 0 && <span style={{ '--tinggi': `${(n / maks) * 100}%` } as CSSProperties} />}
          </span>
        ))}
      </div>
    </div>
  );
}

function labelSumbu(tanggal: string, i: number, jumlah: number): string {
  const d = uraiTanggal(tanggal);
  if (jumlah <= 7) return NAMA_HARI[d.getDay()].slice(0, 3);
  return (jumlah - 1 - i) % 7 === 0 ? `${d.getDate()} ${NAMA_BULAN_SINGKAT[d.getMonth()]}` : '';
}

function Isi() {
  const sekarang = useJam(1000);
  const timer = usePomodoro();
  const tersimpan = useStatistik((s) => s.hari);
  const [rentang, setRentang] = useState<Rentang>('7');
  const [sorot, setSorot] = useState<number | null>(null);

  const data = tambahSegmen(tersimpan, segmenFokus(timer, sekarang));
  const hariIni = tanggalLokal(new Date(sekarang));
  const hari = rentangHari(data, hariIni, Number(rentang));
  const terakhir = hari.length - 1;
  const pilih = sorot ?? terakhir;
  const rinci = hari[pilih];
  const streak = streakSekarang(data, hariIni);
  const kosong = Object.keys(data).length === 0;
  const jumlahkan = (n: number[]) => n.reduce((a, b) => a + b, 0);
  const fokus = hari.map((h) => h.fokusMs);
  const tugas = hari.map((h) => h.tugas);

  function sentuh(e: React.PointerEvent) {
    const kolom = (e.target as HTMLElement).closest<HTMLElement>('[data-indeks]');
    if (kolom) setSorot(Number(kolom.dataset.indeks));
  }

  function tekan(e: KeyboardEvent) {
    const tujuan: Record<string, number> = {
      ArrowLeft: pilih - 1,
      ArrowRight: pilih + 1,
      Home: 0,
      End: terakhir,
    };
    if (!(e.key in tujuan)) return;
    e.preventDefault();
    setSorot(Math.min(terakhir, Math.max(0, tujuan[e.key])));
  }

  return (
    <div className={gaya.isi}>
      <div className={gaya.streak}>
        <strong>
          <AngkaTitik teks={String(streak)} />
        </strong>
        <span>
          hari beruntun
          <small>Terpanjang {streakTerpanjang(data)} hari</small>
        </span>
        <div className={gaya.rentang}>
          <Tab
            pilihan={RENTANG}
            aktif={rentang}
            onPilih={(r) => {
              setRentang(r);
              setSorot(null);
            }}
            label="Rentang statistik"
          />
        </div>
      </div>
      <div
        className={gaya.area}
        role="group"
        aria-label="Grafik harian, pilih hari dengan panah kiri dan kanan"
        tabIndex={0}
        onKeyDown={tekan}
        onBlur={() => setSorot(null)}
        onPointerMove={sentuh}
        onPointerDown={sentuh}
        onPointerLeave={() => setSorot(null)}
      >
        <Grafik
          judul="Fokus"
          total={formatDurasi(jumlahkan(fokus))}
          puncak={formatDurasi(Math.max(...fokus))}
          nilai={fokus}
          terpilih={pilih}
        />
        <Grafik
          judul="Tugas selesai"
          total={String(jumlahkan(tugas))}
          puncak={String(Math.max(...tugas))}
          nilai={tugas}
          terpilih={pilih}
        />
        <div className={gaya.sumbu} aria-hidden="true">
          {hari.map((h, i) => (
            <span key={h.tanggal} data-terpilih={i === pilih}>
              {labelSumbu(h.tanggal, i, hari.length)}
            </span>
          ))}
        </div>
      </div>
      <div className={gaya.rinci} aria-live={sorot === null ? 'off' : 'polite'}>
        {kosong ? (
          'Selesaikan satu sesi fokus atau tugas untuk memulai.'
        ) : (
          <>
            <span>{pilih === terakhir ? 'Hari ini' : formatTanggalSingkat(rinci.tanggal)}</span>
            <span>
              {formatDurasi(rinci.fokusMs)} · {rinci.sesi} sesi · {rinci.tugas} tugas
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export default function Statistik() {
  return (
    <BingkaiWidget id="statistik" judul="Statistik" {...ukuranProps('statistik')}>
      <Isi />
    </BingkaiWidget>
  );
}
