'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon, { type NamaIkon } from '@/komponen/ui/Ikon';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { useJam } from '@/kait/useJam';
import { muatPemakaianAi } from '@/layanan/pemakaianAi';
import {
  formatToken,
  ringkasPemakaian,
  SUMBER,
  type Pemakaian,
  type RingkasanPemakaian,
} from '@/logika/pemakaianAi';
import { dua, formatTanggalSingkat, tanggalLokal } from '@/logika/tanggal';
import { usePemakaianAi, type RentangPemakaian } from '@/penyimpanan/pemakaianAi';
import { ukuranProps } from './ukuran';
import gaya from './Token.module.css';

const RENTANG: { id: RentangPemakaian; label: string }[] = [
  { id: '7', label: '7 hari' },
  { id: '30', label: '30 hari' },
];
const JEDA_HARI_MS = 60_000;
const MAKS_MODEL = 3;
const PANDUAN = 'https://github.com/fjrmhri/desktop-pixel#panel-token-ai';

function Panduan({ gagal, memuat }: { gagal: boolean; memuat: boolean }) {
  return (
    <div className={gaya.panduan}>
      <p>
        {gagal
          ? 'Pembaca pemakaian tidak menjawab. Pastikan programnya berjalan dan izin jaringan lokal diberikan.'
          : 'Lihat pemakaian token Claude dan Antigravity dari catatan di komputer ini.'}
      </p>
      <p>
        Perlu program kecil Pemakaian AI di komputer ini. Cukup dipasang sekali; unduhan dan
        langkahnya ada di Panduan.
      </p>
      <div className={gaya.aksi}>
        <Tombol
          varian="utama"
          disabled={memuat}
          onClick={() => {
            usePemakaianAi.setState({ terhubung: true });
            void muatPemakaianAi();
          }}
        >
          {memuat ? 'Menghubungkan...' : gagal ? 'Coba lagi' : 'Hubungkan'}
        </Tombol>
        <a href={PANDUAN} target="_blank" rel="noreferrer">
          Panduan
        </a>
      </div>
    </div>
  );
}

function Grafik({ hari }: { hari: RingkasanPemakaian['hari'] }) {
  const [pilih, setPilih] = useState<string | null>(null);
  const jumlah = (h: (typeof hari)[number]) => SUMBER.reduce((n, s) => n + h.nilai[s.id], 0);
  const puncak = Math.max(1, ...hari.map(jumlah));
  const aktif = hari.find((h) => h.tanggal === pilih) ?? hari[hari.length - 1];

  return (
    <figure className={gaya.grafik}>
      <div className={gaya.batang} aria-hidden="true" onPointerLeave={() => setPilih(null)}>
        {hari.map((h) => (
          <div
            key={h.tanggal}
            className={gaya.kolom}
            data-aktif={h === aktif}
            onPointerEnter={() => setPilih(h.tanggal)}
          >
            {SUMBER.map(
              (s) =>
                h.nilai[s.id] > 0 && (
                  <span
                    key={s.id}
                    data-sumber={s.id}
                    style={{ '--tinggi': `${(h.nilai[s.id] / puncak) * 100}%` } as CSSProperties}
                  />
                ),
            )}
          </div>
        ))}
      </div>
      <figcaption aria-hidden="true">
        {formatTanggalSingkat(aktif.tanggal)}
        <span>{SUMBER.map((s) => `${s.nama} ${formatToken(aktif.nilai[s.id])}`).join(' · ')}</span>
      </figcaption>
      <table className={gaya.tabel}>
        <caption>Token baru per hari</caption>
        <thead>
          <tr>
            <th scope="col">Tanggal</th>
            {SUMBER.map((s) => (
              <th key={s.id} scope="col">
                {s.nama}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hari.map((h) => (
            <tr key={h.tanggal}>
              <th scope="row">{formatTanggalSingkat(h.tanggal)}</th>
              {SUMBER.map((s) => (
                <td key={s.id}>{formatToken(h.nilai[s.id])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Arus({ ikon, nama, jumlah }: { ikon: NamaIkon; nama: string; jumlah: number }) {
  return (
    <span title={nama}>
      <Ikon nama={ikon} ukuran={13} />
      <span className="tersembunyi">{nama}</span>
      {formatToken(jumlah)}
    </span>
  );
}

function Rincian({ data, galat }: { data: Pemakaian; galat: boolean }) {
  const rentang = usePemakaianAi((s) => s.rentang);
  const hariIni = tanggalLokal(new Date(useJam(JEDA_HARI_MS)));
  const r = useMemo(
    () => ringkasPemakaian(data.sumber, hariIni, Number(rentang)),
    [data, hariIni, rentang],
  );
  const dibuat = new Date(data.dibuat);

  return (
    <>
      <Tab
        pilihan={RENTANG}
        aktif={rentang}
        onPilih={(id) => usePemakaianAi.setState({ rentang: id })}
        label="Rentang pemakaian"
      />
      {SUMBER.map((s) => {
        const status = data.sumber.find((x) => x.id === s.id);
        const t = r.total[s.id];
        return (
          <section key={s.id} className={gaya.sumber} aria-label={s.nama}>
            <span className={gaya.tanda} data-sumber={s.id} />
            <span className={gaya.nama}>{s.nama}</span>
            <strong>{status?.ditemukan ? formatToken(t.baru) : '-'}</strong>
            {status?.ditemukan ? (
              <div className={gaya.arus}>
                <Arus ikon="atas" nama="Token masuk" jumlah={t.masuk} />
                <Arus ikon="bawah" nama="Token keluar" jumlah={t.keluar} />
                {t.cacheBaca > 0 && (
                  <Arus ikon="cache" nama="Cache dibaca ulang" jumlah={t.cacheBaca} />
                )}
              </div>
            ) : (
              <small>Catatan pemakaian tidak ditemukan</small>
            )}
            {!!status?.takTerbaca && <small>{status.takTerbaca} berkas tidak terbaca</small>}
          </section>
        );
      })}
      <Grafik hari={r.hari} />
      {r.model.length > 0 && (
        <ul className={gaya.model} aria-label="Model terbanyak">
          {r.model.slice(0, MAKS_MODEL).map((m) => (
            <li key={`${m.sumber}:${m.nama}`}>
              <span className={gaya.tanda} data-sumber={m.sumber} />
              <span className={gaya.namaModel} title={m.nama}>
                {m.nama}
              </span>
              <span>{formatToken(m.baru)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className={gaya.footer}>
        {galat ? 'Terputus, data' : 'Diperbarui'} {dua(dibuat.getHours())}.
        {dua(dibuat.getMinutes())}
      </div>
    </>
  );
}

export default function Token() {
  const terhubung = usePemakaianAi((s) => s.terhubung);
  const data = usePemakaianAi((s) => s.data);
  const galat = usePemakaianAi((s) => s.galat);
  const memuat = usePemakaianAi((s) => s.memuat);

  return (
    <BingkaiWidget
      id="token"
      judul="Token AI"
      {...ukuranProps('token')}
      aksiTambahan={
        data && (
          <Tombol
            varian="ikon"
            aria-label="Muat ulang pemakaian"
            title="Muat ulang"
            disabled={memuat}
            onClick={() => void muatPemakaianAi()}
          >
            <Ikon nama="muatUlang" />
          </Tombol>
        )
      }
    >
      <div className={gaya.isi}>
        {data ? (
          <Rincian data={data} galat={galat} />
        ) : (
          <Panduan gagal={terhubung && galat} memuat={memuat} />
        )}
      </div>
    </BingkaiWidget>
  );
}
