'use client';

import { useEffect } from 'react';
import { muatGambarLatar, useGambarLatar } from '@/penyimpanan/gambarLatar';
import PilihGambar from './ui/PilihGambar';
import gaya from './LatarGambar.module.css';

/** Gambar diam milik pengguna sebagai latar; tanpa gambar, layar tetap hitam. */
export default function LatarGambar() {
  const { status, url } = useGambarLatar();

  useEffect(() => {
    if (useGambarLatar.getState().status === 'memuat') void muatGambarLatar();
  }, []);

  return (
    <div className={gaya.latar} data-siap={status === 'memuat' ? '0' : '1'} data-latar="gambar">
      {/* eslint-disable-next-line @next/next/no-img-element -- berkas lokal pengguna dari IndexedDB */}
      {url && <img src={url} alt="" />}
    </div>
  );
}

export function AjakanGambar() {
  const kosong = useGambarLatar((s) => s.status === 'kosong');
  if (!kosong) return null;
  return (
    <div className={gaya.ajakan}>
      <PilihGambar />
    </div>
  );
}
