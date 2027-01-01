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

const PETAK = 14;
const SKALA = 16;

function kanvasKecil(ukuran: number) {
  const kanvas = document.createElement('canvas');
  kanvas.width = ukuran;
  kanvas.height = ukuran;
  return { kanvas, ctx: kanvas.getContext('2d', { willReadFrequently: true })! };
}

/** Terang tiap petak menjadi besar titik, seperti cetakan halftone. */
function gambarTitik(tujuan: HTMLCanvasElement, sumber: CanvasImageSource) {
  const { ctx } = kanvasKecil(PETAK);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sumber, 0, 0, PETAK, PETAK);
  const { data } = ctx.getImageData(0, 0, PETAK, PETAK);
  const terang = Array.from(
    { length: PETAK * PETAK },
    (_, i) => 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2],
  );
  const min = Math.min(...terang);
  const rentang = Math.max(1, Math.max(...terang) - min);
  const hasil = tujuan.getContext('2d')!;
  hasil.fillStyle = '#000000';
  hasil.fillRect(0, 0, tujuan.width, tujuan.height);
  hasil.fillStyle = '#ffffff';
  terang.forEach((t, i) => {
    const r = (0.08 + 0.38 * ((t - min) / rentang)) * SKALA;
    hasil.beginPath();
    hasil.arc(
      ((i % PETAK) + 0.5) * SKALA,
      (Math.floor(i / PETAK) + 0.5) * SKALA,
      r,
      0,
      2 * Math.PI,
    );
    hasil.fill();
  });
}

export default function Sampul({ genre, nomor, className }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [daftar, setDaftar] = useState<string[] | null>(null);
  const src = daftar ? berkasSampul(daftar, genre, nomor) : null;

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
    const tujuan = kanvas.current;
    if (!tujuan || !daftar) return;
    const cadangan = () => {
      const { kanvas: sumber, ctx } = kanvasKecil(UKURAN_SAMPUL);
      gambarSampul(ctx, genre, nomor);
      gambarTitik(tujuan, sumber);
    };
    if (!src) return cadangan();
    const gambar = new Image();
    gambar.onload = () => gambarTitik(tujuan, gambar);
    gambar.onerror = cadangan;
    gambar.src = src;
    return () => {
      gambar.onload = null;
      gambar.onerror = null;
    };
  }, [daftar, genre, nomor, src]);

  return (
    <canvas
      ref={kanvas}
      width={PETAK * SKALA}
      height={PETAK * SKALA}
      className={className}
      role="img"
      aria-label={`Sampul ${NAMA_GENRE[genre]} ${nomor}`}
    />
  );
}
