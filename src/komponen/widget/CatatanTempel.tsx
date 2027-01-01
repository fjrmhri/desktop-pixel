'use client';

import { useEffect, useRef, useState } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { useCatatan } from '@/penyimpanan/catatan';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { useToast } from '@/penyimpanan/toast';
import type { WarnaCatatan } from '@/tipe';
import { ukuranProps } from './ukuran';
import gaya from './CatatanTempel.module.css';

const NADA: Record<WarnaCatatan, 'terang' | 'gelap'> = {
  kuning: 'terang',
  pink: 'terang',
  hijau: 'gelap',
  biru: 'gelap',
};

export default function CatatanTempel({ id }: { id: string }) {
  const catatan = useCatatan((s) => s.daftar.find((c) => c.id === id));
  const ubahTeks = useCatatan((s) => s.ubahTeks);
  const gantiWarna = useCatatan((s) => s.gantiWarna);
  const [teks, setTeks] = useState(catatan?.teks ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tertunda = useRef<string | null>(null);

  const simpanSekarang = useRef(() => {});
  useEffect(() => {
    simpanSekarang.current = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      if (tertunda.current !== null) {
        ubahTeks(id, tertunda.current);
        tertunda.current = null;
      }
    };
  }, [id, ubahTeks]);

  useEffect(() => {
    const saatTutup = () => simpanSekarang.current();
    window.addEventListener('pagehide', saatTutup);
    return () => {
      window.removeEventListener('pagehide', saatTutup);
      simpanSekarang.current();
    };
  }, []);

  if (!catatan) return null;

  function saatUbah(nilai: string) {
    setTeks(nilai);
    tertunda.current = nilai;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => simpanSekarang.current(), 400);
  }

  function hapus() {
    simpanSekarang.current();
    const item = useCatatan.getState().daftar.find((c) => c.id === id);
    const kunci = `catatan:${id}`;
    const tata = useTataLetak.getState().widget[kunci];
    useCatatan.getState().hapus(id);
    useTataLetak.getState().hapus(kunci);
    if (!item) return;
    useToast.getState().tampilkan('Catatan dihapus', {
      label: 'Urungkan',
      jalankan: () => {
        useCatatan.getState().pulihkan(item);
        if (tata) useTataLetak.getState().setStatus(kunci, tata);
      },
    });
  }

  const warna = `var(--catatan-${catatan.warna})`;

  return (
    <BingkaiWidget
      id={`catatan:${id}`}
      judul="Catatan"
      warnaLatar={warna}
      nada={NADA[catatan.warna]}
      {...ukuranProps('catatan')}
      aksiTambahan={
        <button
          type="button"
          className={gaya.warna}
          aria-label="Ganti warna catatan"
          title="Ganti warna"
          onClick={() => gantiWarna(id)}
        />
      }
      onTutup={hapus}
      labelTutup="Hapus catatan"
    >
      <textarea
        className={gaya.teks}
        aria-label="Isi catatan"
        maxLength={500}
        value={teks}
        onChange={(e) => saatUbah(e.target.value)}
      />
    </BingkaiWidget>
  );
}
