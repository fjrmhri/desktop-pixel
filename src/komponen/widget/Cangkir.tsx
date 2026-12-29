'use client';

import { useEffect, useRef } from 'react';
import type { ModePomodoro } from '@/tipe';

const LEBAR = 44;
const TINGGI = 44;
const ATAS = 17;
const DASAR = 36;

const TEH: Record<ModePomodoro, [string, string, string]> = {
  fokus: ['#e79a4c', '#c96f35', '#9c4a2a'],
  istirahat: ['#b3c76c', '#87a04c', '#5f7a3a'],
  panjang: ['#a8745a', '#7d4c3c', '#573029'],
};

/** Setengah lebar badan cangkir pada baris y. */
const setengah = (y: number) => (y > DASAR - 2 ? 8 : y > DASAR - 5 ? 11 : y > DASAR - 9 ? 13 : 14);

/** Cangkir kaca berisi teh yang menyusut mengikuti sisa waktu. */
export default function Cangkir({
  mode,
  rasio,
  mengepul,
  waktu,
  className,
}: {
  mode: ModePomodoro;
  rasio: number;
  mengepul: boolean;
  waktu: number;
  className?: string;
}) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const permukaan = Math.round(DASAR - 2 - rasio * (DASAR - ATAS - 6));
  const langkah = mengepul ? Math.floor(waktu / 250) % 24 : -1;

  useEffect(() => {
    const ctx = kanvas.current?.getContext('2d');
    if (!ctx) return;
    const kotak = (x: number, y: number, w: number, h: number, warna: string) => {
      ctx.fillStyle = warna;
      ctx.fillRect(x, y, w, h);
    };
    const [terang, dasar, gelap] = TEH[mode];
    ctx.clearRect(0, 0, LEBAR, TINGGI);
    // Tatakan
    kotak(4, 38, 32, 2, '#6b4438');
    kotak(5, 38, 30, 1, '#fff6e4');
    kotak(8, 40, 24, 2, '#6b4438');
    kotak(9, 40, 22, 1, '#d9b48f');
    // Gagang
    kotak(34, 20, 5, 2, '#6b4438');
    kotak(38, 22, 2, 7, '#6b4438');
    kotak(33, 29, 5, 2, '#6b4438');
    for (let y = ATAS; y <= DASAR; y++) {
      const s = setengah(y);
      kotak(20 - s - 1, y, s * 2 + 2, 1, '#6b4438');
      const teh = y >= permukaan && y < DASAR;
      kotak(20 - s, y, s * 2, 1, teh ? dasar : '#fdf3df');
      if (teh) {
        kotak(20 + s - 5, y, 5, 1, gelap);
        if (y === permukaan) kotak(20 - s, y, s * 2, 1, terang);
      } else kotak(20 + s - 4, y, 4, 1, '#ecd8ba');
      if (y > ATAS + 1 && y < DASAR - 3) kotak(20 - s + 2, y, 2, 1, teh ? terang : '#ffffff');
    }
    kotak(5, ATAS - 1, 30, 1, '#6b4438');
    kotak(6, ATAS, 28, 1, '#fffaf0');
    if (langkah < 0) return;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 9; j++) {
        const y = ATAS - 4 - j;
        if ((j + langkah + i * 3) % 12 > 6) continue;
        const x = 12 + i * 8 + Math.round(Math.sin((j - langkah) * 0.6 + i * 2) * 1.6);
        ctx.globalAlpha = 0.75 - j * 0.07;
        kotak(x, y, 2, 1, '#c9a183');
      }
    ctx.globalAlpha = 1;
  }, [mode, permukaan, langkah]);

  return (
    <canvas
      ref={kanvas}
      width={LEBAR}
      height={TINGGI}
      className={['piksel', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    />
  );
}
