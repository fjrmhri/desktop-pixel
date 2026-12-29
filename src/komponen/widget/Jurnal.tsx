'use client';

import { useEffect, useRef, useState } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Tombol from '@/komponen/ui/Tombol';
import { useJam } from '@/kait/useJam';
import { cuplikan, hitungKata, MAKS_JURNAL, riwayat } from '@/logika/jurnal';
import {
  formatTanggalPanjang,
  formatTanggalSingkat,
  tambahHari,
  tanggalLokal,
  uraiTanggal,
} from '@/logika/tanggal';
import { usePengaturan } from '@/penyimpanan/pengaturan';
import { useJurnal } from '@/penyimpanan/jurnal';
import type { Suasana } from '@/tipe';
import { ukuranProps } from './ukuran';
import gaya from './Jurnal.module.css';

const SUASANA: { id: Suasana; label: string }[] = [
  { id: 'senang', label: 'Senang' },
  { id: 'semangat', label: 'Semangat' },
  { id: 'biasa', label: 'Biasa' },
  { id: 'lelah', label: 'Lelah' },
  { id: 'sedih', label: 'Sedih' },
];

function Editor({ tanggal }: { tanggal: string }) {
  const entri = useJurnal((s) => s.entri[tanggal]);
  const ubah = useJurnal((s) => s.ubah);
  const [teks, setTeks] = useState(entri?.teks ?? '');
  const [tersimpan, setTersimpan] = useState(false);
  const timerSimpan = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerLabel = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tertunda = useRef<string | null>(null);

  const simpanSekarang = useRef((tampilkan: boolean) => {
    void tampilkan;
  });
  useEffect(() => {
    simpanSekarang.current = (tampilkan: boolean) => {
      if (timerSimpan.current) clearTimeout(timerSimpan.current);
      timerSimpan.current = null;
      if (tertunda.current === null) return;
      ubah(tanggal, { teks: tertunda.current });
      tertunda.current = null;
      if (tampilkan) {
        setTersimpan(true);
        if (timerLabel.current) clearTimeout(timerLabel.current);
        timerLabel.current = setTimeout(() => setTersimpan(false), 1500);
      }
    };
  }, [tanggal, ubah]);

  useEffect(() => {
    const tutup = () => simpanSekarang.current(false);
    window.addEventListener('pagehide', tutup);
    return () => {
      window.removeEventListener('pagehide', tutup);
      simpanSekarang.current(false);
      if (timerLabel.current) clearTimeout(timerLabel.current);
    };
  }, []);

  function saatUbah(nilai: string) {
    setTeks(nilai);
    tertunda.current = nilai;
    if (timerSimpan.current) clearTimeout(timerSimpan.current);
    timerSimpan.current = setTimeout(() => simpanSekarang.current(true), 500);
  }

  function pilihSuasana(id: Suasana) {
    simpanSekarang.current(false);
    ubah(tanggal, { suasana: entri?.suasana === id ? null : id });
  }

  return (
    <>
      <div className={gaya.suasana} role="group" aria-label="Suasana hari ini">
        {SUASANA.map((s) => (
          <button
            key={s.id}
            type="button"
            className={entri?.suasana === s.id ? `${gaya.wajah} ${gaya.aktif}` : gaya.wajah}
            aria-label={s.label}
            aria-pressed={entri?.suasana === s.id}
            title={s.label}
            onClick={() => pilihSuasana(s.id)}
          >
            <Ikon nama={s.id} skala={2} />
          </button>
        ))}
      </div>
      <textarea
        className={gaya.teks}
        aria-label="Isi jurnal"
        placeholder="Tulis ceritamu hari ini…"
        maxLength={MAKS_JURNAL}
        value={teks}
        onChange={(e) => saatUbah(e.target.value)}
      />
      <div className={gaya.status}>
        <span>{hitungKata(teks)} kata</span>
        <span className={gaya.tersimpan} style={{ opacity: tersimpan ? 1 : 0 }}>
          Tersimpan
        </span>
      </div>
    </>
  );
}

export default function Jurnal() {
  const sekarang = useJam(30_000);
  const hariIni = tanggalLokal(new Date(sekarang));
  const nama = usePengaturan((s) => s.nama);
  const entri = useJurnal((s) => s.entri);
  const [terpilih, setTerpilih] = useState(hariIni);
  const [lihatRiwayat, setLihatRiwayat] = useState(false);

  const judul = nama.trim() ? `Jurnal ${nama.trim()}` : 'Jurnal';
  const daftar = riwayat(entri);

  return (
    <BingkaiWidget
      id="jurnal"
      judul={judul}
      warnaJudul="var(--judul-jurnal)"
      {...ukuranProps('jurnal')}
      aksiTambahan={
        <Tombol
          className={gaya.tombolRiwayat}
          onClick={() => setLihatRiwayat(!lihatRiwayat)}
          aria-pressed={lihatRiwayat}
        >
          Riwayat
        </Tombol>
      }
    >
      <div className={gaya.isi}>
        <div className={gaya.navigasi}>
          <Tombol
            varian="ikon"
            aria-label="Hari sebelumnya"
            onClick={() => setTerpilih(tambahHari(terpilih, -1))}
          >
            <Ikon nama="kiri" />
          </Tombol>
          <button
            type="button"
            className={gaya.tanggal}
            title="Kembali ke hari ini"
            onClick={() => setTerpilih(hariIni)}
          >
            {formatTanggalPanjang(uraiTanggal(terpilih))}
          </button>
          <Tombol
            varian="ikon"
            aria-label="Hari berikutnya"
            disabled={terpilih >= hariIni}
            onClick={() => setTerpilih(tambahHari(terpilih, 1))}
          >
            <Ikon nama="kanan" />
          </Tombol>
        </div>

        {lihatRiwayat ? (
          <ul className={gaya.riwayat}>
            {daftar.length === 0 && <li className={gaya.kosong}>Belum ada entri.</li>}
            {daftar.map(({ tanggal, entri: e }) => (
              <li key={tanggal}>
                <button
                  type="button"
                  className={gaya.barisRiwayat}
                  onClick={() => {
                    setTerpilih(tanggal);
                    setLihatRiwayat(false);
                  }}
                >
                  <span className={gaya.tglRiwayat}>{formatTanggalSingkat(tanggal)}</span>
                  <span className={gaya.ikonRiwayat}>{e.suasana && <Ikon nama={e.suasana} />}</span>
                  <span className={gaya.cuplikan}>{cuplikan(e.teks)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Editor key={terpilih} tanggal={terpilih} />
        )}
      </div>
    </BingkaiWidget>
  );
}
