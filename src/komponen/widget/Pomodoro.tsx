'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { ukuranProps } from './ukuran';

export default function Pomodoro() {
  return (
    <BingkaiWidget
      id="pomodoro"
      judul="POMODORO"
      warnaJudul="var(--judul-pomodoro)"
      {...ukuranProps('pomodoro')}
    >
      …
    </BingkaiWidget>
  );
}
