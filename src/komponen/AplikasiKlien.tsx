'use client';

import dynamic from 'next/dynamic';
import LayarMuat from './LayarMuat';

const AplikasiDesktop = dynamic(() => import('./AplikasiDesktop'), {
  ssr: false,
  loading: () => <LayarMuat />,
});

export default function AplikasiKlien() {
  return <AplikasiDesktop />;
}
