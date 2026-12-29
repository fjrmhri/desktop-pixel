'use client';

import { useToast } from '@/penyimpanan/toast';
import Tombol from './Tombol';
import gaya from './Toast.module.css';

export default function Toast() {
  const daftar = useToast((s) => s.daftar);
  const tutup = useToast((s) => s.tutup);

  return (
    <div className={gaya.wadah} role="status" aria-live="polite">
      {daftar.map((t) => (
        <div key={t.id} className={`${gaya.toast} kertas`}>
          <span>{t.teks}</span>
          {t.aksi && (
            <Tombol
              onClick={() => {
                t.aksi?.jalankan();
                tutup(t.id);
              }}
            >
              {t.aksi.label}
            </Tombol>
          )}
        </div>
      ))}
    </div>
  );
}
