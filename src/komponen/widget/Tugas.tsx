'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { ukuranProps } from './ukuran';

export default function Tugas() {
  return (
    <BingkaiWidget
      id="tugas"
      judul="TUGAS"
      warnaJudul="var(--judul-tugas)"
      {...ukuranProps('tugas')}
    >
      …
    </BingkaiWidget>
  );
}
