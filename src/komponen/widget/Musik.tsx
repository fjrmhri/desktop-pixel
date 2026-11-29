'use client';

import { useEffect, useRef, useState } from 'react';
import { gambarSampul, UKURAN_SAMPUL } from '@/adegan/sampulMusik';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Tab from '@/komponen/ui/Tab';
import { berkasSampul, muatDaftarAset } from '@/layanan/daftarAset';
import { alihPutar, aturVolume, berikut, cari, pilihGenre, sebelum } from '@/layanan/pemutarMusik';
import { bersihkanJudul, DAFTAR_GENRE, formatDurasi, NAMA_GENRE, type Genre } from '@/logika/musik';
import { useMusik, useStatusMusik } from '@/penyimpanan/musik';
import { ukuranProps } from './ukuran';
import gaya from './Musik.module.css';

const TAB_GENRE: { id: Genre; label: string }[] = DAFTAR_GENRE.map((g) => ({
  id: g,
  label: NAMA_GENRE[g].toUpperCase(),
}));

function Sampul({ genre, nomor, memutar }: { genre: Genre; nomor: number; memutar: boolean }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [daftar, setDaftar] = useState<string[] | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const src = daftar ? berkasSampul(daftar, genre, nomor) : null;
  const pakaiGambar = src !== null && gagal !== src;

  useEffect(() => {
    let aktif = true;
    void muatDaftarAset().then((d) => {
      if (aktif) setDaftar(d.sampul);
    });
    return () => {
      aktif = false;
    };
  }, []);

  useEffect(() => {
    if (pakaiGambar) return;
    const ctx = kanvas.current?.getContext('2d');
    if (ctx) gambarSampul(ctx, genre, nomor);
  }, [genre, nomor, pakaiGambar]);

  const label = `Sampul ${NAMA_GENRE[genre]} ${nomor}`;
  return (
    <div className={gaya.sampul}>
      {pakaiGambar ? (
        // eslint-disable-next-line @next/next/no-img-element -- piksel kecil; next/image menambah penghalusan yang tidak diinginkan
        <img src={src} alt={label} className="piksel" onError={() => setGagal(src)} />
      ) : (
        <canvas
          ref={kanvas}
          width={UKURAN_SAMPUL}
          height={UKURAN_SAMPUL}
          className="piksel"
          role="img"
          aria-label={label}
        />
      )}
      {memutar && (
        <span className={gaya.eq} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </div>
  );
}

export default function Musik() {
  const genre = useMusik((s) => s.genre);
  const indeks = useMusik((s) => s.indeks[s.genre]);
  const volume = useMusik((s) => s.volume);
  const acak = useMusik((s) => s.acak);
  const ubah = useMusik((s) => s.ubah);
  const daftar = useStatusMusik((s) => s.daftar[genre]);
  const muat = useStatusMusik((s) => s.muat);
  const memutar = useStatusMusik((s) => s.memutar);
  const posisi = useStatusMusik((s) => s.posisi);
  const durasi = useStatusMusik((s) => s.durasi);
  const galat = useStatusMusik((s) => s.galat);

  const lagu = daftar.length > 0 ? daftar[Math.min(indeks, daftar.length - 1)] : null;
  const nomor = lagu ? lagu.nomor || indeks + 1 : 1;
  const kosong = muat === 'kosong' || (muat === 'siap' && daftar.length === 0);

  let judul = 'Memuat musik…';
  let artis = '';
  if (kosong) judul = 'Musik belum tersedia';
  else if (lagu) {
    judul = bersihkanJudul(lagu.judul, genre, nomor);
    artis = lagu.artis;
  }

  return (
    <BingkaiWidget
      id="musik"
      judul="MUSIK"
      warnaJudul="var(--judul-musik)"
      {...ukuranProps('musik')}
    >
      <div className={gaya.isi}>
        <Sampul genre={genre} nomor={nomor} memutar={memutar} />
        <div className={gaya.kanan}>
          <Tab pilihan={TAB_GENRE} aktif={genre} onPilih={pilihGenre} label="Genre musik" />
          <div className={gaya.judul} title={judul} data-judul-lagu>
            {judul}
          </div>
          <div className={gaya.artis}>
            {galat ? 'Lagu gagal dimuat' : artis || ' '}
            {lagu && daftar.length > 0 && (
              <span className={gaya.urutan}>
                {Math.min(indeks, daftar.length - 1) + 1}/{daftar.length}
              </span>
            )}
          </div>
          <div className={gaya.progres}>
            <span>{formatDurasi(posisi)}</span>
            <input
              type="range"
              min={0}
              max={durasi || 0}
              step={1}
              value={Math.min(posisi, durasi || 0)}
              disabled={!durasi}
              aria-label="Posisi lagu"
              onChange={(e) => cari(Number(e.target.value))}
            />
            <span>{formatDurasi(durasi)}</span>
          </div>
          <div className={gaya.kontrol}>
            <button
              type="button"
              className={gaya.tombol}
              aria-label="Lagu sebelumnya"
              title="Lagu sebelumnya"
              disabled={kosong}
              onClick={sebelum}
            >
              <Ikon nama="sebelum" />
            </button>
            <button
              type="button"
              className={`${gaya.tombol} ${gaya.utama}`}
              aria-label={memutar ? 'Jeda musik' : 'Putar musik'}
              title={memutar ? 'Jeda' : 'Putar'}
              disabled={kosong}
              onClick={alihPutar}
            >
              <Ikon nama={memutar ? 'jeda' : 'putar'} />
            </button>
            <button
              type="button"
              className={gaya.tombol}
              aria-label="Lagu berikutnya"
              title="Lagu berikutnya"
              disabled={kosong}
              onClick={() => berikut()}
            >
              <Ikon nama="berikut" />
            </button>
            <button
              type="button"
              className={acak ? `${gaya.tombol} ${gaya.aktif}` : gaya.tombol}
              aria-label="Acak lagu"
              aria-pressed={acak}
              title="Acak"
              onClick={() => ubah({ acak: !acak })}
            >
              <Ikon nama="acak" />
            </button>
            <span className={gaya.volume}>
              <Ikon nama="volume" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                aria-label="Volume musik"
                onChange={(e) => aturVolume(Number(e.target.value) / 100)}
              />
            </span>
          </div>
        </div>
      </div>
    </BingkaiWidget>
  );
}
