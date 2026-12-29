'use client';

import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Masukan from '@/komponen/ui/Masukan';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { MAKS_TUGAS, useTugas, type FilterTugas, type ItemTugas } from '@/penyimpanan/tugas';
import { ukuranProps } from './ukuran';
import gaya from './Tugas.module.css';

const FILTER: { id: FilterTugas; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'aktif', label: 'Aktif' },
  { id: 'selesai', label: 'Selesai' },
];

const PESAN_KOSONG: Record<FilterTugas, string> = {
  semua: 'Belum ada tugas. Tulis di atas, lalu tekan Enter.',
  aktif: 'Semua tugas sudah beres.',
  selesai: 'Belum ada tugas yang selesai.',
};

function BarisTugas({ tugas }: { tugas: ItemTugas }) {
  const alih = useTugas((s) => s.alihSelesai);
  const ubahTeks = useTugas((s) => s.ubahTeks);
  const hapus = useTugas((s) => s.hapus);
  const tugasFokusId = usePomodoro((s) => s.tugasFokusId);
  const setTugasFokus = usePomodoro((s) => s.setTugasFokus);
  const [edit, setEdit] = useState<string | null>(null);
  const batal = useRef(false);

  function selesaiEdit() {
    if (batal.current) {
      batal.current = false;
      setEdit(null);
      return;
    }
    const teks = (edit ?? '').trim();
    if (!teks) {
      hapus(tugas.id);
      if (tugasFokusId === tugas.id) setTugasFokus(null);
    } else ubahTeks(tugas.id, teks);
    setEdit(null);
  }

  function tekan(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') e.currentTarget.blur();
    else if (e.key === 'Escape') {
      batal.current = true;
      e.currentTarget.blur();
    }
  }

  return (
    <li className={gaya.baris} data-tugas={tugas.teks}>
      <button
        type="button"
        role="checkbox"
        aria-checked={tugas.selesai}
        aria-label={`Selesai: ${tugas.teks}`}
        className={gaya.centang}
        onClick={() => alih(tugas.id)}
      >
        {tugas.selesai && <Ikon nama="centang" />}
      </button>
      {edit === null ? (
        <span
          className={tugas.selesai ? `${gaya.teks} ${gaya.coret}` : gaya.teks}
          onDoubleClick={() => setEdit(tugas.teks)}
          title="Klik ganda untuk ubah"
        >
          {tugas.teks}
        </span>
      ) : (
        <Masukan
          autoFocus
          aria-label="Ubah tugas"
          maxLength={120}
          value={edit}
          onChange={(e) => setEdit(e.target.value)}
          onBlur={selesaiEdit}
          onKeyDown={tekan}
        />
      )}
      <button
        type="button"
        className={tugasFokusId === tugas.id ? `${gaya.aksi} ${gaya.aktifFokus}` : gaya.aksi}
        aria-label={`Fokus pada: ${tugas.teks}`}
        title="Jadikan tugas fokus"
        onClick={() => setTugasFokus(tugasFokusId === tugas.id ? null : tugas.id)}
      >
        <Ikon nama="fokus" />
      </button>
      <button
        type="button"
        className={`${gaya.aksi} ${gaya.hapus}`}
        aria-label={`Hapus: ${tugas.teks}`}
        onClick={() => {
          hapus(tugas.id);
          if (tugasFokusId === tugas.id) setTugasFokus(null);
        }}
      >
        <Ikon nama="tutup" />
      </button>
    </li>
  );
}

export default function Tugas() {
  const daftar = useTugas((s) => s.daftar);
  const filter = useTugas((s) => s.filter);
  const tambah = useTugas((s) => s.tambah);
  const setFilter = useTugas((s) => s.setFilter);
  const hapusSelesai = useTugas((s) => s.hapusSelesai);
  const [teks, setTeks] = useState('');

  const tampil = useMemo(
    () =>
      daftar.filter((t) =>
        filter === 'semua' ? true : filter === 'aktif' ? !t.selesai : t.selesai,
      ),
    [daftar, filter],
  );
  const selesai = daftar.filter((t) => t.selesai).length;
  const penuh = daftar.length >= MAKS_TUGAS;

  function kirim(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return;
    const bersih = teks.trim();
    if (!bersih || penuh) return;
    tambah(bersih);
    setTeks('');
  }

  return (
    <BingkaiWidget
      id="tugas"
      judul="Tugas"
      warnaJudul="var(--judul-tugas)"
      {...ukuranProps('tugas')}
    >
      <div className={gaya.isi}>
        <Masukan
          aria-label="Tugas baru"
          placeholder={penuh ? 'Daftar penuh (maks 100)' : 'Tulis tugas, lalu Enter'}
          maxLength={120}
          disabled={penuh}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          onKeyDown={kirim}
        />
        <Tab pilihan={FILTER} aktif={filter} onPilih={setFilter} label="Filter tugas" />
        {tampil.length === 0 && (
          <div className={gaya.kosong}>
            <Ikon nama="tugas" skala={2} />
            <span>{PESAN_KOSONG[daftar.length === 0 ? 'semua' : filter]}</span>
          </div>
        )}
        <ul className={gaya.daftar} hidden={tampil.length === 0}>
          {tampil.map((t) => (
            <BarisTugas key={t.id} tugas={t} />
          ))}
        </ul>
        <div className={gaya.footer}>
          <span>
            {selesai}/{daftar.length} beres
          </span>
          {selesai > 0 && <Tombol onClick={hapusSelesai}>Hapus yang selesai</Tombol>}
        </div>
      </div>
    </BingkaiWidget>
  );
}
