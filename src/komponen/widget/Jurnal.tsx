'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { ukuranProps } from './ukuran';

export default function Jurnal() {
  return (
    <BingkaiWidget
      id="jurnal"
      judul="JURNAL"
      warnaJudul="var(--judul-jurnal)"
      {...ukuranProps('jurnal')}
    >
      …
    </BingkaiWidget>
  );
}
