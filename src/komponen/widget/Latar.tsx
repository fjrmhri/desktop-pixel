'use client';

import { DAFTAR_LATAR, NAMA_LATAR } from '@/adegan/latar/daftar';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Rentang from '@/komponen/ui/Rentang';
import Saklar from '@/komponen/ui/Saklar';
import Tombol from '@/komponen/ui/Tombol';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePratinjau, type PratinjauCuaca } from '@/penyimpanan/pratinjau';
import type { FaseWaktu } from '@/tipe';
import { ukuranProps } from './ukuran';
import gaya from './Latar.module.css';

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

function Pemilih<T extends string>({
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
  const indeks = daftar.findIndex((p) => p.id === nilai);
  const geser = (n: number) => onPilih(daftar[(indeks + n + daftar.length) % daftar.length].id);
  return (
    <div className={gaya.baris} role="group" aria-label={judul}>
      <span>{judul}</span>
      <div className={gaya.pemilih}>
        <Tombol varian="ikon" aria-label={`${judul} sebelumnya`} onClick={() => geser(-1)}>
          <Ikon nama="kiri" />
        </Tombol>
        <span aria-live="polite">{daftar[indeks].label}</span>
        <Tombol varian="ikon" aria-label={`${judul} berikutnya`} onClick={() => geser(1)}>
          <Ikon nama="kanan" />
        </Tombol>
      </div>
    </div>
  );
}

/** Meracik suasana: tempat, waktu, cuaca, dan suara. */
export default function Latar({ onBerikutnya }: { onBerikutnya: () => void }) {
  const { latar, suasana, volumeSuasana, ubah } = usePengaturan();
  const { fase, cuaca, setFase, setCuaca } = usePratinjau();

  return (
    <BingkaiWidget id="latar" judul="Latar & cuaca" {...ukuranProps('latar')}>
      <div className={gaya.isi}>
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
          <button type="button" aria-label="Latar berikutnya" onClick={onBerikutnya}>
            <span className={gaya.gambar}>
              <Ikon nama="berikut" skala={1.5} />
            </span>
            Berikutnya
          </button>
        </div>
        <Pemilih judul="Waktu" daftar={FASE} nilai={fase} onPilih={setFase} />
        <Pemilih judul="Cuaca" daftar={CUACA} nilai={cuaca} onPilih={setCuaca} />
        <Saklar label="Suara hujan & kota" nilai={suasana} onUbah={(v) => ubah({ suasana: v })} />
        <Rentang
          max={100}
          nilai={Math.round(volumeSuasana * 100)}
          disabled={!suasana}
          aria-label="Volume suasana"
          onChange={(e) => ubah({ volumeSuasana: Number(e.target.value) / 100 })}
        />
      </div>
    </BingkaiWidget>
  );
}
