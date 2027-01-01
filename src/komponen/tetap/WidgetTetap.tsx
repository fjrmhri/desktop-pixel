'use client';

import type { ReactNode } from 'react';
import { useViewport } from '@/kait/useViewport';
import { letakTetap, widgetTertutup, type IdTetap } from '@/logika/widgetTetap';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import type { IdWidget } from '@/tipe';
import BatasGalat from '@/komponen/ui/BatasGalat';
import HariIni from './HariIni';
import KomputerRingkas from './KomputerRingkas';
import KontribusiGithub from './KontribusiGithub';
import TokenRingkas from './TokenRingkas';
import gaya from './WidgetTetap.module.css';

/** Yang lebih dulu menang bila layar terlalu kecil untuk semuanya. */
const URUTAN: IdTetap[] = ['kontribusi', 'token', 'hariIni', 'komputer'];

/** Widget diam di sudut wallpaper, di bawah semua panel. */
export default function WidgetTetap({ onBukaPanel }: { onBukaPanel: (id: IdWidget) => void }) {
  const area = useViewport();
  const pilihan = usePengaturan((s) => s.widgetTetap);
  const widget = useTataLetak((s) => s.widget);
  const letak = letakTetap(area);
  const tampil = URUTAN.filter((id) => pilihan[id]);
  const tertutup = widgetTertutup(letak, tampil, widget, area);

  const isi: Record<IdTetap, ReactNode> = {
    kontribusi: <KontribusiGithub maksPekan={letak.pekan} onBuka={() => onBukaPanel('github')} />,
    token: <TokenRingkas onBuka={() => onBukaPanel('token')} />,
    hariIni: <HariIni onBuka={onBukaPanel} />,
    komputer: <KomputerRingkas onBuka={() => onBukaPanel('komputer')} />,
  };

  return tampil.map((id) => {
    const { x, y, lebar, tinggi } = letak.kotak[id];
    return (
      <div
        key={id}
        className={gaya.widget}
        data-tetap={id}
        data-tertutup={tertutup.has(id)}
        style={{ left: x, top: area.atas + y, width: lebar, height: tinggi }}
      >
        <BatasGalat>{isi[id]}</BatasGalat>
      </div>
    );
  });
}
