'use client';

import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Rentang from '@/komponen/ui/Rentang';
import Sampul from '@/komponen/ui/Sampul';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { useLagu } from '@/kait/useLagu';
import { alihPutar, aturVolume, berikut, cari, pilihGenre, sebelum } from '@/layanan/pemutarMusik';
import { DAFTAR_GENRE, formatDurasi, NAMA_GENRE, type Genre } from '@/logika/musik';
import { useMusik, useStatusMusik } from '@/penyimpanan/musik';
import { ukuranProps } from './ukuran';
import gaya from './Musik.module.css';

const TAB_GENRE: { id: Genre; label: string }[] = DAFTAR_GENRE.map((g) => ({
  id: g,
  label: NAMA_GENRE[g],
}));

export default function Musik() {
  const { genre, nomor, kosong, memutar, judul, artis, urutan } = useLagu();
  const volume = useMusik((s) => s.volume);
  const acak = useMusik((s) => s.acak);
  const ubah = useMusik((s) => s.ubah);
  const posisi = useStatusMusik((s) => s.posisi);
  const durasi = useStatusMusik((s) => s.durasi);
  const galat = useStatusMusik((s) => s.galat);

  return (
    <BingkaiWidget
      id="musik"
      judul="Musik"
      warnaJudul="var(--judul-musik)"
      {...ukuranProps('musik')}
    >
      <div className={gaya.isi}>
        <Tab pilihan={TAB_GENRE} aktif={genre} onPilih={pilihGenre} label="Genre musik" />
        <div className={gaya.lagu}>
          <div className={gaya.album} data-memutar={memutar}>
            <span className={gaya.piringan} aria-hidden="true" />
            <Sampul genre={genre} nomor={nomor} className={gaya.sampul} />
          </div>
          <div className={gaya.keterangan}>
            <div className={gaya.judul} title={judul} data-judul-lagu>
              {judul}
            </div>
            <div className={gaya.artis}>{galat ? 'Lagu gagal dimuat' : artis}</div>
            <div className={gaya.urutan}>{urutan}</div>
          </div>
        </div>
        <div className={gaya.progres}>
          <span>{formatDurasi(posisi)}</span>
          <Rentang
            max={durasi || 0}
            step={1}
            nilai={Math.min(posisi, durasi || 0)}
            disabled={!durasi}
            aria-label="Posisi lagu"
            onChange={(e) => cari(Number(e.target.value))}
          />
          <span>{formatDurasi(durasi)}</span>
        </div>
        <div className={gaya.kontrol}>
          <Tombol
            varian="ikon"
            className={acak ? gaya.aktif : undefined}
            aria-label="Acak lagu"
            aria-pressed={acak}
            title="Acak"
            onClick={() => ubah({ acak: !acak })}
          >
            <Ikon nama="acak" />
          </Tombol>
          <Tombol
            varian="ikon"
            aria-label="Lagu sebelumnya"
            title="Lagu sebelumnya"
            disabled={kosong}
            onClick={sebelum}
          >
            <Ikon nama="sebelum" />
          </Tombol>
          <Tombol
            varian="utama"
            className={gaya.putar}
            aria-label={memutar ? 'Jeda musik' : 'Putar musik'}
            title={memutar ? 'Jeda' : 'Putar'}
            disabled={kosong}
            onClick={alihPutar}
          >
            <Ikon nama={memutar ? 'jeda' : 'putar'} />
          </Tombol>
          <Tombol
            varian="ikon"
            aria-label="Lagu berikutnya"
            title="Lagu berikutnya"
            disabled={kosong}
            onClick={() => berikut()}
          >
            <Ikon nama="berikut" />
          </Tombol>
          <span className={gaya.volume}>
            <Ikon nama="volume" />
            <Rentang
              max={100}
              nilai={Math.round(volume * 100)}
              aria-label="Volume musik"
              onChange={(e) => aturVolume(Number(e.target.value) / 100)}
            />
          </span>
        </div>
      </div>
    </BingkaiWidget>
  );
}
