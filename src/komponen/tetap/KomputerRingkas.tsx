'use client';

import { useInfoSistem } from '@/layanan/infoSistem';
import { Kepala, Keterangan, Meter } from './Bagian';
import gaya from './WidgetTetap.module.css';

export default function KomputerRingkas({ onBuka }: { onBuka: () => void }) {
  const info = useInfoSistem((s) => s.info);
  const ram = info?.ram ? Math.round((info.ram.terpakai / info.ram.total) * 100) : null;
  const baris =
    info &&
    ([
      ['CPU', info.cpu],
      ['GPU', info.gpu],
      ['RAM', ram],
    ] as const);
  return (
    <button type="button" className={gaya.tombol} onClick={onBuka}>
      {baris ? (
        baris.map(([label, persen]) => (
          <Meter
            key={label}
            label={label}
            nilai={persen === null ? 'Tidak terbaca' : `${persen}%`}
            bagian={(persen ?? 0) / 100}
          />
        ))
      ) : (
        <Kepala judul="Komputer">
          <Keterangan isi="Data belum tersedia" kecil="Hanya lewat Lively Wallpaper" />
        </Kepala>
      )}
    </button>
  );
}
