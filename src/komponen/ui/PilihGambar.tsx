'use client';

import { useRef, type ChangeEvent } from 'react';
import { simpanGambarLatar, useGambarLatar } from '@/penyimpanan/gambarLatar';
import { useToast } from '@/penyimpanan/toast';
import Tombol from './Tombol';

export default function PilihGambar({ utama = false }: { utama?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const ada = useGambarLatar((s) => s.status === 'ada');

  async function pilih(e: ChangeEvent<HTMLInputElement>) {
    const berkas = e.target.files?.[0];
    e.target.value = '';
    if (!berkas) return;
    const galat = await simpanGambarLatar(berkas);
    useToast.getState().tampilkan(galat ?? 'Gambar latar dipasang.', undefined, 'latar');
  }

  return (
    <>
      <Tombol varian={utama ? 'utama' : 'biasa'} onClick={() => input.current?.click()}>
        {ada ? 'Ganti gambar' : 'Pilih gambar latar'}
      </Tombol>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label="Berkas gambar latar"
        onChange={(e) => void pilih(e)}
      />
    </>
  );
}
