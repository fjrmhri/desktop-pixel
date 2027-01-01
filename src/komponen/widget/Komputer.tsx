'use client';

import type { CSSProperties } from 'react';
import AngkaTitik from '@/komponen/ui/AngkaTitik';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { useInfoSistem } from '@/layanan/infoSistem';
import { formatGb, formatLaju } from '@/logika/infoSistem';
import { ukuranProps } from './ukuran';
import gaya from './Komputer.module.css';

const AMBANG_TINGGI = 85;

interface PropsBaris {
  label: string;
  nama: string | null;
  persen: number | null;
}

function Baris({ label, nama, persen }: PropsBaris) {
  return (
    <div className={gaya.baris}>
      <span className={gaya.label}>{label}</span>
      <span className={gaya.nama} title={nama ?? undefined}>
        {nama}
      </span>
      <span className={gaya.nilai}>
        {persen === null ? (
          'Tidak terbaca'
        ) : (
          <>
            <AngkaTitik className={gaya.angka} teks={String(persen)} />%
          </>
        )}
      </span>
      <div
        className={gaya.meter}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={persen ?? 0}
        aria-valuetext={persen === null ? 'Tidak terbaca' : `${persen}%`}
        data-tinggi={persen !== null && persen >= AMBANG_TINGGI}
        style={{ '--isi': (persen ?? 0) / 100 } as CSSProperties}
      />
    </div>
  );
}

export default function Komputer() {
  const info = useInfoSistem((s) => s.info);
  const ram = info?.ram;

  return (
    <BingkaiWidget id="komputer" judul="Komputer" {...ukuranProps('komputer')}>
      {info ? (
        <div className={gaya.isi}>
          <Baris label="CPU" nama={info.namaCpu} persen={info.cpu} />
          <Baris label="GPU" nama={info.namaGpu} persen={info.gpu} />
          <Baris
            label="RAM"
            nama={ram ? `${formatGb(ram.terpakai)} dari ${formatGb(ram.total)} GB` : null}
            persen={ram ? Math.round((ram.terpakai / ram.total) * 100) : null}
          />
          <div className={gaya.jaringan}>
            <span className={gaya.label}>Jaringan</span>
            {info.jaringan ? (
              <>
                <span className={gaya.nama} title={info.namaJaringan ?? undefined}>
                  {info.namaJaringan}
                </span>
                <span className={gaya.laju}>
                  <span>Unduh {formatLaju(info.jaringan.unduh)}</span>
                  <span>Unggah {formatLaju(info.jaringan.unggah)}</span>
                </span>
              </>
            ) : (
              <span className={gaya.nilai}>Tidak terbaca</span>
            )}
          </div>
        </div>
      ) : (
        <div className={gaya.kosong}>
          <strong>Data komputer belum tersedia</strong>
          <p>
            Browser tidak bisa membaca CPU, GPU, RAM, dan jaringan. Data hanya dikirim oleh Lively
            Wallpaper dengan opsi <code>--system-information</code>.
          </p>
        </div>
      )}
    </BingkaiWidget>
  );
}
