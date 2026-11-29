'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import { ukuranProps } from './ukuran';

export default function Jam() {
  return (
    <BingkaiWidget id="jam" judul="JAM" warnaJudul="var(--judul-jam)" {...ukuranProps('jam')}>
      …
    </BingkaiWidget>
  );
}
