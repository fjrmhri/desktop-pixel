'use client';

import type { NamaIkon } from '@/adegan/sprite/ikon';
import { useDebug } from '@/kait/useDebug';
import { useJam } from '@/kait/useJam';
import { useKeadaanAdegan } from '@/kait/useKeadaanAdegan';
import { perbaruiCuaca } from '@/layanan/penjadwalCuaca';
import { cuacaDipaksa, labelCuacaTampil } from '@/logika/keadaanAdegan';
import { dua, formatTanggalPanjang, sapaan } from '@/logika/tanggal';
import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePratinjau } from '@/penyimpanan/pratinjau';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Tombol from '@/komponen/ui/Tombol';
import { ukuranProps } from './ukuran';
import gaya from './Jam.module.css';

const WARNA_CUACA: Partial<Record<NamaIkon, string>> = {
  cerah: '#e8a33a',
  bulan: '#d9b45c',
  hujan: '#4d8fc0',
  badai: '#8a6cc0',
};

export default function Jam() {
  const keadaan = useKeadaanAdegan();
  const ikonCuaca: NamaIkon = keadaan.kabut
    ? 'kabut'
    : keadaan.kategori === 'cerah' && keadaan.fase === 'malam'
      ? 'bulan'
      : keadaan.kategori;
  const sekarang = useJam(1000);
  const d = new Date(sekarang);
  const nama = usePengaturan((s) => s.nama);
  const tampilkanDetik = usePengaturan((s) => s.tampilkanDetik);
  const data = useCuacaStore((s) => s.data);
  const status = useCuacaStore((s) => s.status);
  const izinDitolak = useCuacaStore((s) => s.izinDitolak);
  const debug = useDebug();
  const pratinjauCuaca = usePratinjau((s) => s.cuaca);

  const paksa = cuacaDipaksa(debug, pratinjauCuaca);
  const label = labelCuacaTampil(data, paksa);

  let barisCuaca: string;
  let tooltip: string | undefined;
  if (label?.pratinjau) {
    barisCuaca = `${label.teks} · Pratinjau`;
  } else if (label && data) {
    barisCuaca = `${Math.round(data.suhu)}°C · ${label.teks} · ${data.lokasiLabel}`;
    const diperbarui = new Date(data.diambilPada);
    tooltip = `Diperbarui ${dua(diperbarui.getHours())}:${dua(diperbarui.getMinutes())}`;
    if (izinDitolak) tooltip += '\nIzin lokasi ditolak — atur kota di Pengaturan';
  } else {
    barisCuaca = status === 'gagal' ? 'Cuaca tidak tersedia' : 'Memuat cuaca…';
  }

  return (
    <BingkaiWidget id="jam" judul="JAM" warnaJudul="var(--judul-jam)" {...ukuranProps('jam')}>
      <div className={gaya.isi}>
        <div className={gaya.waktu} aria-label={`${dua(d.getHours())}:${dua(d.getMinutes())}`}>
          <span>{dua(d.getHours())}</span>
          <span className={gaya.titikDua} style={{ opacity: d.getSeconds() % 2 === 0 ? 1 : 0.2 }}>
            :
          </span>
          <span>{dua(d.getMinutes())}</span>
          {tampilkanDetik && <span className={gaya.detik}>:{dua(d.getSeconds())}</span>}
        </div>
        <div className={gaya.tanggal}>{formatTanggalPanjang(d)}</div>
        <div className={gaya.sapaan}>{sapaan(d, nama)}</div>
        <div className={gaya.cuaca} title={tooltip}>
          {label && (
            <span style={{ color: WARNA_CUACA[ikonCuaca] ?? 'var(--tinta-lembut)' }}>
              <Ikon nama={ikonCuaca} skala={1.5} />
            </span>
          )}
          <span>{barisCuaca}</span>
          {!label && status === 'gagal' && (
            <Tombol
              varian="ikon"
              aria-label="Muat ulang cuaca"
              title="Muat ulang cuaca"
              onClick={() => void perbaruiCuaca(true)}
            >
              <Ikon nama="muatUlang" />
            </Tombol>
          )}
        </div>
      </div>
    </BingkaiWidget>
  );
}
