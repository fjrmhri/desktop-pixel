'use client';

import { useMemo } from 'react';
import { useJam } from '@/kait/useJam';
import { formatToken, ringkasPemakaian, SUMBER, type Pemakaian } from '@/logika/pemakaianAi';
import { NAMA_HARI, tanggalLokal, uraiTanggal } from '@/logika/tanggal';
import { jalurTitik } from '@/logika/titik';
import { PETAK, tumpukanToken, waktuData } from '@/logika/widgetTetap';
import { usePemakaianAi } from '@/penyimpanan/pemakaianAi';
import { Kepala, Keterangan, PADAM } from './Bagian';
import gaya from './WidgetTetap.module.css';

const JUMLAH_HARI = 7;
const TINGGI = 7;
/** Tiap hari dua kolom titik dan satu kolom kosong yang sedikit dilebarkan. */
const LANGKAH = 3.3;
const LEBAR = (JUMLAH_HARI - 1) * LANGKAH + 2;

function Grafik({ data, hariIni }: { data: Pemakaian | null; hariIni: string }) {
  const { jalur, nama } = useMemo(() => {
    const { hari } = ringkasPemakaian(data?.sumber ?? [], hariIni, JUMLAH_HARI);
    const titik: Record<'claude' | 'antigravity' | 'padam', [number, number][]> = {
      claude: [],
      antigravity: [],
      padam: [],
    };
    tumpukanToken(hari, TINGGI).forEach((t, i) => {
      for (let y = 0; y < TINGGI; y++) {
        const jenis =
          y < t.claude ? 'claude' : y < t.claude + t.antigravity ? 'antigravity' : 'padam';
        for (const x of [0, 1]) titik[jenis].push([i * LANGKAH + x, TINGGI - 1 - y]);
      }
    });
    return {
      jalur: {
        claude: jalurTitik(titik.claude, 0.43),
        antigravity: jalurTitik(titik.antigravity, 0.25),
        padam: jalurTitik(titik.padam, PADAM.r),
      },
      nama: hari.map((h) => NAMA_HARI[uraiTanggal(h.tanggal).getDay()].slice(0, 3)),
    };
  }, [data, hariIni]);
  return (
    <svg
      viewBox={`0 0 ${LEBAR} ${TINGGI + 2}`}
      width={LEBAR * PETAK}
      height={(TINGGI + 2) * PETAK}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={jalur.claude} />
      <path d={jalur.antigravity} opacity={0.8} />
      <path d={jalur.padam} opacity={PADAM.pekat} />
      {nama.map((n, i) => (
        <text
          key={n}
          x={i * LANGKAH + 1}
          y={8.65}
          textAnchor="middle"
          className={gaya.bulan}
          data-kini={i === JUMLAH_HARI - 1}
        >
          {n}
        </text>
      ))}
    </svg>
  );
}

function Rincian({ data, hariIni }: { data: Pemakaian; hariIni: string }) {
  const { total } = useMemo(() => ringkasPemakaian(data.sumber, hariIni, 1), [data, hariIni]);
  return (
    <span className={gaya.rincian}>
      {SUMBER.map((s) => (
        <small key={s.id} data-sumber={s.id}>
          {s.nama}{' '}
          <b>
            {data.sumber.find((x) => x.id === s.id)?.ditemukan
              ? formatToken(total[s.id].hariIni)
              : '-'}
          </b>
        </small>
      ))}
    </span>
  );
}

export default function TokenRingkas({ onBuka }: { onBuka: () => void }) {
  const terhubung = usePemakaianAi((s) => s.terhubung);
  const data = usePemakaianAi((s) => s.data);
  const galat = usePemakaianAi((s) => s.galat);
  const sekarang = new Date(useJam(60_000));
  const hariIni = tanggalLokal(sekarang);

  let kepala;
  if (data) {
    const { total } = ringkasPemakaian(data.sumber, hariIni, 1);
    const [angka, satuan] = formatToken(total.claude.hariIni + total.antigravity.hariIni).split(
      ' ',
    );
    const lama = galat ? `, data ${waktuData(Date.parse(data.dibuat), sekarang)}` : '';
    kepala = (
      <Kepala judul={`Token hari ini${lama}`} angka={angka} satuan={satuan}>
        <Rincian data={data} hariIni={hariIni} />
      </Kepala>
    );
  } else {
    const [isi, kecil] = !terhubung
      ? ['Belum terhubung', 'Klik untuk menghubungkan']
      : galat
        ? ['Program tidak menjawab', 'Klik untuk mencoba lagi']
        : ['Memuat token', 'Membaca catatan di komputer'];
    kepala = (
      <Kepala judul="Token hari ini">
        <Keterangan isi={isi} kecil={kecil} />
      </Kepala>
    );
  }
  return (
    <button type="button" className={gaya.tombol} onClick={onBuka}>
      {kepala}
      <Grafik data={data} hariIni={hariIni} />
    </button>
  );
}
