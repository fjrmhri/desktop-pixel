'use client';

import { useCallback, useEffect } from 'react';
import { latarBerikutnya, NAMA_LATAR } from '@/adegan/latar/daftar';
import { waktunyaGanti } from '@/logika/gantiLatar';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { useToast } from '@/penyimpanan/toast';

const PERIKSA_MS = 30_000;

function pindah() {
  const { latar, ubah } = usePengaturan.getState();
  const baru = latarBerikutnya(latar);
  ubah({ latar: baru, latarSejak: Date.now() });
  return baru;
}

export function useGantiLatar(otomatis: boolean) {
  useEffect(() => {
    if (!otomatis) return;
    const periksa = () => {
      const { jedaLatar, latarSejak } = usePengaturan.getState();
      if (waktunyaGanti(jedaLatar, latarSejak, Date.now())) pindah();
    };
    periksa();
    const id = setInterval(periksa, PERIKSA_MS);
    return () => clearInterval(id);
  }, [otomatis]);

  return useCallback(() => {
    useToast.getState().tampilkan(`Latar: ${NAMA_LATAR[pindah()]}`);
  }, []);
}
