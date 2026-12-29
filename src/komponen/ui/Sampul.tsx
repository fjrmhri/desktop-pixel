'use client';

import { useEffect, useRef, useState } from 'react';
import { gambarSampul, UKURAN_SAMPUL } from '@/adegan/sampulMusik';
import { berkasSampul, muatDaftarAset } from '@/layanan/daftarAset';
import { NAMA_GENRE, type Genre } from '@/logika/musik';

interface Props {
  genre: Genre;
  nomor: number;
  className?: string;
}

export default function Sampul({ genre, nomor, className }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [daftar, setDaftar] = useState<string[] | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const src = daftar ? berkasSampul(daftar, genre, nomor) : null;
  const pakaiGambar = src !== null && gagal !== src;
  const kelas = ['piksel', className].filter(Boolean).join(' ');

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
  return pakaiGambar ? (
    // eslint-disable-next-line @next/next/no-img-element -- piksel kecil; next/image menambah penghalusan yang tidak diinginkan
    <img src={src} alt={label} className={kelas} onError={() => setGagal(src)} />
  ) : (
    <canvas
      ref={kanvas}
      width={UKURAN_SAMPUL}
      height={UKURAN_SAMPUL}
      className={kelas}
      role="img"
      aria-label={label}
    />
  );
}
