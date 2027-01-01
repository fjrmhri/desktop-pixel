'use client';

import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { useJam } from '@/kait/useJam';
import { mulaiPenjadwalKontribusi } from '@/layanan/kontribusi';
import {
  HARI_SEPEKAN,
  jumlahPada,
  pekanAwal,
  susunKisi,
  type KisiKontribusi,
  type Kontribusi,
} from '@/logika/kontribusi';
import {
  NAMA_BULAN_SINGKAT,
  NAMA_HARI,
  tambahHari,
  tanggalLokal,
  uraiTanggal,
} from '@/logika/tanggal';
import { jalurTitik } from '@/logika/titik';
import { PETAK, waktuData } from '@/logika/widgetTetap';
import { useKontribusi } from '@/penyimpanan/kontribusi';
import { Kepala, Keterangan, PADAM } from './Bagian';
import gaya from './WidgetTetap.module.css';

/** Makin banyak kontribusi, makin besar titiknya. */
const TITIK = [
  PADAM,
  { r: 0.22, pekat: 0.75 },
  { r: 0.31, pekat: 0.85 },
  { r: 0.39, pekat: 0.95 },
  { r: 0.46, pekat: 1 },
];
/** Tujuh baris hari dan dua baris untuk nama bulan. */
const TINGGI_KISI = HARI_SEPEKAN + 2;

function kisiKosong(pekan: number): KisiKontribusi {
  const semua = Array.from({ length: pekan * HARI_SEPEKAN }, (_, i): [number, number] => [
    Math.floor(i / HARI_SEPEKAN),
    i % HARI_SEPEKAN,
  ]);
  return { pekan, titik: [semua], bulan: [] };
}

function Petunjuk({ data, hari, kolom }: { data: Kontribusi; hari: number; kolom: number }) {
  const d = uraiTanggal(tambahHari(data.awal, hari));
  const baris = hari % HARI_SEPEKAN;
  const kiri = kolom * PETAK;
  return (
    <span
      className={gaya.petunjuk}
      data-balik={kolom > 20}
      style={{ left: kiri + PETAK / 2, top: baris * PETAK + PETAK / 2 }}
    >
      {NAMA_HARI[d.getDay()]}, {d.getDate()} {NAMA_BULAN_SINGKAT[d.getMonth()]}:{' '}
      {data.jumlah[hari] || 'tidak ada'} kontribusi
    </span>
  );
}

function Kisi({ data, maksPekan }: { data: Kontribusi | null; maksPekan: number }) {
  const [tunjuk, setTunjuk] = useState<{ kolom: number; baris: number } | null>(null);
  const kisi = useMemo(
    () => (data ? susunKisi(data, maksPekan) : kisiKosong(maksPekan)),
    [data, maksPekan],
  );
  const jalur = useMemo(() => kisi.titik.map((t, i) => jalurTitik(t, TITIK[i].r)), [kisi]);
  const hari =
    data && tunjuk ? (tunjuk.kolom + pekanAwal(data, maksPekan)) * HARI_SEPEKAN + tunjuk.baris : -1;
  const ada = data !== null && hari >= 0 && hari < data.jumlah.length;

  function gerak(e: PointerEvent<SVGSVGElement>) {
    const k = e.currentTarget.getBoundingClientRect();
    const kolom = Math.floor((e.clientX - k.left) / PETAK);
    const baris = Math.floor((e.clientY - k.top) / PETAK);
    const sah = kolom >= 0 && kolom < kisi.pekan && baris >= 0 && baris < HARI_SEPEKAN;
    setTunjuk((lama) => {
      if (!sah) return null;
      return lama?.kolom === kolom && lama.baris === baris ? lama : { kolom, baris };
    });
  }

  return (
    <span className={gaya.kisi}>
      <svg
        viewBox={`0 0 ${kisi.pekan} ${TINGGI_KISI}`}
        width={kisi.pekan * PETAK}
        height={TINGGI_KISI * PETAK}
        fill="currentColor"
        aria-hidden="true"
        onPointerMove={gerak}
        onPointerLeave={() => setTunjuk(null)}
      >
        {/* Bidang penuh agar celah antartitik ikut menangkap tetikus. */}
        <rect width={kisi.pekan} height={HARI_SEPEKAN} fill="transparent" />
        {jalur.map((d, i) => (
          <path key={i} d={d} opacity={TITIK[i].pekat} data-tingkat={i} />
        ))}
        {kisi.bulan.map((b) => (
          <text key={b.kolom} x={b.kolom + 0.1} y={8.65} className={gaya.bulan}>
            {b.nama}
          </text>
        ))}
        {ada && tunjuk && (
          <circle
            cx={tunjuk.kolom + 0.5}
            cy={tunjuk.baris + 0.5}
            r={0.68}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.11}
          />
        )}
      </svg>
      {ada && tunjuk && <Petunjuk data={data} hari={hari} kolom={tunjuk.kolom} />}
    </span>
  );
}

export default function KontribusiGithub({
  maksPekan,
  onBuka,
}: {
  maksPekan: number;
  onBuka: () => void;
}) {
  const data = useKontribusi((s) => s.data);
  const galat = useKontribusi((s) => s.galat);
  const diambilPada = useKontribusi((s) => s.diambilPada);
  const sekarang = new Date(useJam(60_000));
  useEffect(() => mulaiPenjadwalKontribusi(), []);

  const hariIni = data ? jumlahPada(data, tanggalLokal(sekarang)) : 0;
  return (
    <button type="button" className={gaya.tombol} onClick={onBuka}>
      {data ? (
        <Kepala judul="Kontribusi GitHub" angka={String(data.total)}>
          <Keterangan
            isi="dalam setahun terakhir"
            kecil={
              galat
                ? `Terputus, data ${waktuData(diambilPada, sekarang)}`
                : hariIni
                  ? `${hariIni} hari ini`
                  : 'Belum ada hari ini'
            }
          />
        </Kepala>
      ) : (
        <Kepala judul="Kontribusi GitHub">
          <Keterangan
            isi={galat ? 'Kontribusi belum tersedia' : 'Memuat kontribusi'}
            kecil={galat ? 'Dicoba lagi otomatis' : 'Mengambil data dari GitHub'}
          />
        </Kepala>
      )}
      <Kisi data={data} maksPekan={maksPekan} />
    </button>
  );
}
