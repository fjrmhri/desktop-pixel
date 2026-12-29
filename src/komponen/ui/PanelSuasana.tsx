'use client';

import { useEffect, useRef } from 'react';
import { DAFTAR_LATAR, NAMA_LATAR } from '@/adegan/latar/daftar';
import type { PosisiDok } from '@/logika/tataLetak';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePratinjau, type PratinjauCuaca } from '@/penyimpanan/pratinjau';
import type { FaseWaktu } from '@/tipe';
import Rentang from './Rentang';
import Saklar from './Saklar';
import Tombol from './Tombol';
import gaya from './PanelSuasana.module.css';

interface Props {
  dok: PosisiDok;
  onBerikutnya: () => void;
  onTutup: () => void;
}

const FASE: { id: FaseWaktu | null; label: string }[] = [
  { id: null, label: 'Ikut jam' },
  { id: 'pagi', label: 'Pagi' },
  { id: 'siang', label: 'Siang' },
  { id: 'sore', label: 'Sore' },
  { id: 'malam', label: 'Malam' },
];

const CUACA: { id: PratinjauCuaca | null; label: string }[] = [
  { id: null, label: 'Ikut cuaca' },
  { id: 'cerah', label: 'Cerah' },
  { id: 'berawan', label: 'Berawan' },
  { id: 'hujan-ringan', label: 'Gerimis' },
  { id: 'hujan-lebat', label: 'Hujan lebat' },
  { id: 'badai', label: 'Badai' },
  { id: 'kabut', label: 'Kabut' },
];

function Pilihan<T extends string>({
  judul,
  daftar,
  nilai,
  onPilih,
}: {
  judul: string;
  daftar: { id: T | null; label: string }[];
  nilai: T | null;
  onPilih: (id: T | null) => void;
}) {
  return (
    <div className={gaya.baris} role="group" aria-label={judul}>
      <span className={gaya.judul}>{judul}</span>
      <div className={gaya.pilihan}>
        {daftar.map((p) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={p.id === nilai}
            onClick={() => onPilih(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Panel di atas dok untuk meracik suasana: tempat, waktu, cuaca, dan suara. */
export default function PanelSuasana({ dok, onBerikutnya, onTutup }: Props) {
  const { latar, suasana, volumeSuasana, ubah } = usePengaturan();
  const { fase, cuaca, setFase, setCuaca } = usePratinjau();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    const luar = (e: PointerEvent) => {
      const sasaran = e.target as HTMLElement;
      if (!panel.current?.contains(sasaran) && !sasaran.closest('[data-pemicu-suasana]')) onTutup();
    };
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onTutup();
      document.querySelector<HTMLElement>('[data-pemicu-suasana]')?.focus();
    };
    window.addEventListener('pointerdown', luar);
    window.addEventListener('keydown', tekan);
    return () => {
      window.removeEventListener('pointerdown', luar);
      window.removeEventListener('keydown', tekan);
    };
  }, [onTutup]);

  return (
    <div ref={panel} className={`${gaya.panel} kertas`} data-dok={dok}>
      <div className={gaya.kepala}>
        <h2>Suasana</h2>
        <Tombol onClick={onBerikutnya}>Latar berikutnya</Tombol>
      </div>
      <div className={gaya.latar} role="group" aria-label="Pilih latar">
        {DAFTAR_LATAR.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === latar}
            onClick={() => ubah({ latar: id, latarSejak: Date.now() })}
          >
            <span
              className={`${gaya.gambar} piksel`}
              style={{ backgroundImage: `url(/aset/latar/${id}-kecil.png)` }}
            />
            {NAMA_LATAR[id]}
          </button>
        ))}
      </div>
      <Pilihan judul="Waktu" daftar={FASE} nilai={fase} onPilih={setFase} />
      <Pilihan judul="Cuaca" daftar={CUACA} nilai={cuaca} onPilih={setCuaca} />
      <div className={gaya.baris}>
        <span className={gaya.judul}>Suara</span>
        <div className={gaya.suara}>
          <Saklar label="Suara hujan & kota" nilai={suasana} onUbah={(v) => ubah({ suasana: v })} />
          <Rentang
            max={100}
            nilai={Math.round(volumeSuasana * 100)}
            disabled={!suasana}
            aria-label="Volume suasana"
            onChange={(e) => ubah({ volumeSuasana: Number(e.target.value) / 100 })}
          />
        </div>
      </div>
    </div>
  );
}
