'use client';

import { useJam } from '@/kait/useJam';
import { ringkasAgenda } from '@/logika/widgetTetap';
import { useAgenda } from '@/penyimpanan/agenda';
import { useTugas } from '@/penyimpanan/tugas';
import type { IdWidget } from '@/tipe';
import { Kepala, Keterangan, Meter } from './Bagian';
import gaya from './WidgetTetap.module.css';

export default function HariIni({ onBuka }: { onBuka: (id: IdWidget) => void }) {
  const sekarang = new Date(useJam(10_000));
  const agenda = useAgenda((s) => s.daftar);
  const tugas = useTugas((s) => s.daftar);
  const r = ringkasAgenda(agenda, sekarang);
  const beres = tugas.filter((t) => t.selesai).length;
  return (
    <>
      <button type="button" className={gaya.tombol} onClick={() => onBuka('kalender')}>
        <Kepala judul={r.judul} angka={r.jam}>
          <Keterangan isi={r.isi} kecil={r.keterangan} />
        </Kepala>
      </button>
      <button type="button" className={gaya.tombol} onClick={() => onBuka('tugas')}>
        <Meter
          label="Tugas"
          nilai={tugas.length ? `${beres} dari ${tugas.length} beres` : 'Belum ada'}
          bagian={tugas.length ? beres / tugas.length : 0}
        />
      </button>
    </>
  );
}
