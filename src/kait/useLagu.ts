'use client';

import { bersihkanJudul } from '@/logika/musik';
import { useMusik, useStatusMusik } from '@/penyimpanan/musik';

/** Lagu yang sedang dipilih beserta judul siap tampil. */
export function useLagu() {
  const genre = useMusik((s) => s.genre);
  const indeks = useMusik((s) => s.indeks[s.genre]);
  const daftar = useStatusMusik((s) => s.daftar[genre]);
  const muat = useStatusMusik((s) => s.muat);
  const memutar = useStatusMusik((s) => s.memutar);

  const urutan = Math.min(indeks, daftar.length - 1);
  const lagu = daftar.length > 0 ? daftar[urutan] : null;
  const nomor = lagu ? lagu.nomor || indeks + 1 : 1;
  const kosong = muat === 'kosong' || (muat === 'siap' && daftar.length === 0);
  const judul = lagu
    ? bersihkanJudul(lagu.judul, genre, nomor)
    : kosong
      ? 'Musik belum tersedia'
      : 'Memuat musik…';
  return {
    genre,
    nomor,
    kosong,
    memutar,
    judul,
    artis: lagu?.artis ?? '',
    urutan: lagu ? `${urutan + 1}/${daftar.length}` : '',
  };
}
