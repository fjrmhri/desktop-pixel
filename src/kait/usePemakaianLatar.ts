'use client';

import { useEffect } from 'react';
import { muatPemakaianAi } from '@/layanan/pemakaianAi';
import { usePemakaianAi } from '@/penyimpanan/pemakaianAi';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { useTataLetak } from '@/penyimpanan/tataLetak';

const JEDA_PANEL_MS = 60_000;
/** Widget tampil sepanjang hari, jadi berkas catatan tidak perlu dibaca tiap menit. */
const JEDA_WIDGET_MS = 5 * 60_000;

/** Satu penjadwal untuk panel dan widget Token agar pembaca lokal tidak diminta dua kali. */
export function usePemakaianLatar(ringkas: boolean) {
  const terhubung = usePemakaianAi((s) => s.terhubung);
  const panel = useTataLetak((s) => s.widget.token?.terlihat ?? false);
  const widget = usePengaturan((s) => s.widgetTetap.token) && !ringkas;
  const tersembunyi = usePengaturan((s) => s.widgetTersembunyi);
  const jeda = panel ? JEDA_PANEL_MS : widget ? JEDA_WIDGET_MS : 0;
  const aktif = terhubung && !tersembunyi && jeda > 0;

  useEffect(() => {
    if (!aktif) return;
    void muatPemakaianAi();
    const id = setInterval(() => void muatPemakaianAi(), jeda);
    return () => clearInterval(id);
  }, [aktif, jeda]);
}
