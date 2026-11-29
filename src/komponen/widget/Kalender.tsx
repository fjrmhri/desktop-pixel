'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { ukuranProps } from './ukuran';

export default function Kalender() {
  return (
    <BingkaiWidget
      id="kalender"
      judul="KALENDER"
      warnaJudul="var(--judul-kalender)"
      {...ukuranProps('kalender')}
    >
      …
    </BingkaiWidget>
  );
}
