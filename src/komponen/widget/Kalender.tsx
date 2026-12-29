'use client';

import { useMemo, useState, type KeyboardEvent } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Masukan from '@/komponen/ui/Masukan';
import Tombol from '@/komponen/ui/Tombol';
import { useJam } from '@/kait/useJam';
import { agendaPada, gridBulan, petaWarnaAgenda, type ItemAgenda } from '@/logika/kalender';
import { cariLibur, footerLibur } from '@/logika/libur';
import { formatTanggalSingkat, NAMA_BULAN, tanggalLokal, uraiTanggal } from '@/logika/tanggal';
import { useAgenda } from '@/penyimpanan/agenda';
import type { WarnaAgenda } from '@/tipe';
import { ukuranProps } from './ukuran';
import gaya from './Kalender.module.css';

const HEADER = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const WARNA: WarnaAgenda[] = ['biru', 'merah', 'hijau', 'kuning'];
const NAMA_WARNA: Record<WarnaAgenda, string> = {
  biru: 'Biru',
  merah: 'Merah',
  hijau: 'Hijau',
  kuning: 'Kuning',
};

interface NilaiForm {
  judul: string;
  jam: string;
  warna: WarnaAgenda;
}

function FormAgenda({
  awal,
  onSimpan,
  onBatal,
}: {
  awal: NilaiForm;
  onSimpan: (n: NilaiForm) => void;
  onBatal: () => void;
}) {
  const [nilai, setNilai] = useState(awal);

  function tekan(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onBatal();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      simpan();
    }
  }

  function simpan() {
    const judul = nilai.judul.trim();
    if (!judul) return;
    onSimpan({ ...nilai, judul });
  }

  return (
    <div className={gaya.form} onKeyDown={tekan}>
      <Masukan
        aria-label="Judul agenda"
        placeholder="Judul agenda"
        maxLength={60}
        autoFocus
        value={nilai.judul}
        onChange={(e) => setNilai({ ...nilai, judul: e.target.value })}
      />
      <div className={gaya.barisForm}>
        <Masukan
          type="time"
          aria-label="Jam agenda"
          value={nilai.jam}
          onChange={(e) => setNilai({ ...nilai, jam: e.target.value })}
          className={gaya.masukanJam}
        />
        <div className={gaya.warna} role="radiogroup" aria-label="Warna agenda">
          {WARNA.map((w) => (
            <button
              key={w}
              type="button"
              role="radio"
              aria-checked={nilai.warna === w}
              aria-label={NAMA_WARNA[w]}
              title={NAMA_WARNA[w]}
              className={
                nilai.warna === w ? `${gaya.pilihWarna} ${gaya.pilihAktif}` : gaya.pilihWarna
              }
              style={{ background: `var(--agenda-${w})` }}
              onClick={() => setNilai({ ...nilai, warna: w })}
            />
          ))}
        </div>
      </div>
      <div className={gaya.barisForm}>
        <Tombol onClick={simpan}>Simpan</Tombol>
        <Tombol onClick={onBatal}>Batal</Tombol>
      </div>
    </div>
  );
}

export default function Kalender() {
  const jam = useJam(30_000);
  const hariIni = tanggalLokal(new Date(jam));
  const [tampil, setTampil] = useState(() => {
    const d = new Date(jam);
    return { tahun: d.getFullYear(), bulan: d.getMonth() };
  });
  const [terpilih, setTerpilih] = useState(hariIni);
  const [formTambah, setFormTambah] = useState(false);
  const [sedangEdit, setSedangEdit] = useState<string | null>(null);

  const daftar = useAgenda((s) => s.daftar);
  const tambahAgenda = useAgenda((s) => s.tambah);
  const ubahAgenda = useAgenda((s) => s.ubah);
  const hapusAgenda = useAgenda((s) => s.hapus);

  const sel = useMemo(() => gridBulan(tampil.tahun, tampil.bulan), [tampil]);
  const titik = useMemo(() => petaWarnaAgenda(daftar), [daftar]);
  const agenda = useMemo(() => agendaPada(daftar, terpilih), [daftar, terpilih]);

  function geserBulan(n: number) {
    const d = new Date(tampil.tahun, tampil.bulan + n, 1);
    setTampil({ tahun: d.getFullYear(), bulan: d.getMonth() });
  }

  function keHariIni() {
    const d = uraiTanggal(hariIni);
    setTampil({ tahun: d.getFullYear(), bulan: d.getMonth() });
    setTerpilih(hariIni);
  }

  function pilih(tanggal: string, bulanIni: boolean) {
    setTerpilih(tanggal);
    setFormTambah(false);
    setSedangEdit(null);
    if (!bulanIni) {
      const d = uraiTanggal(tanggal);
      setTampil({ tahun: d.getFullYear(), bulan: d.getMonth() });
    }
  }

  const judulAgenda =
    terpilih === hariIni ? 'Agenda hari ini' : `Agenda ${formatTanggalSingkat(terpilih)}`;

  return (
    <BingkaiWidget
      id="kalender"
      judul="Kalender"
      warnaJudul="var(--judul-kalender)"
      {...ukuranProps('kalender')}
    >
      <div className={gaya.isi}>
        <div className={gaya.navigasi}>
          <Tombol varian="ikon" aria-label="Bulan sebelumnya" onClick={() => geserBulan(-1)}>
            <Ikon nama="kiri" />
          </Tombol>
          <span className={gaya.label}>
            {NAMA_BULAN[tampil.bulan]} {tampil.tahun}
          </span>
          <Tombol varian="ikon" aria-label="Bulan berikutnya" onClick={() => geserBulan(1)}>
            <Ikon nama="kanan" />
          </Tombol>
          <Tombol onClick={keHariIni}>Hari ini</Tombol>
        </div>

        <div
          className={gaya.grid}
          role="group"
          aria-label={`Tanggal ${NAMA_BULAN[tampil.bulan]} ${tampil.tahun}`}
        >
          {HEADER.map((h) => (
            <div key={h} className={gaya.header}>
              {h}
            </div>
          ))}
          {sel.map((s) => {
            const libur = cariLibur(s.tanggal);
            const hari = uraiTanggal(s.tanggal).getDay();
            const kelas = [gaya.sel];
            if (!s.bulanIni) kelas.push(gaya.redup);
            if (s.tanggal === hariIni) kelas.push(gaya.hariIni);
            if (s.tanggal === terpilih) kelas.push(gaya.terpilih);
            if (hari === 0 || libur?.jenis === 'libur') kelas.push(gaya.libur);
            else if (libur?.jenis === 'cuti') kelas.push(gaya.cuti);
            const warnaTitik = titik.get(s.tanggal);
            return (
              <button
                key={s.tanggal}
                type="button"
                data-tanggal={s.tanggal}
                aria-pressed={s.tanggal === terpilih}
                aria-label={`${s.hari} ${NAMA_BULAN[uraiTanggal(s.tanggal).getMonth()]}${libur ? `, ${libur.nama}` : ''}`}
                title={libur ? libur.nama : undefined}
                className={kelas.join(' ')}
                onClick={() => pilih(s.tanggal, s.bulanIni)}
              >
                {s.hari}
                {warnaTitik && (
                  <span
                    className={gaya.titik}
                    style={{ background: `var(--agenda-${warnaTitik})` }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className={gaya.legenda}>
          <span>
            <i className={gaya.kotakLibur} /> Libur
          </span>
          <span>
            <i className={gaya.kotakCuti} /> Cuti
          </span>
        </div>

        <div className={gaya.agenda}>
          <div className={gaya.judulAgenda}>
            <strong>{judulAgenda}</strong>
            {!formTambah && <Tombol onClick={() => setFormTambah(true)}>+ Tambah</Tombol>}
          </div>

          {formTambah && (
            <FormAgenda
              awal={{ judul: '', jam: '', warna: 'biru' }}
              onBatal={() => setFormTambah(false)}
              onSimpan={(n) => {
                tambahAgenda({
                  tanggal: terpilih,
                  jam: n.jam || null,
                  judul: n.judul,
                  warna: n.warna,
                });
                setFormTambah(false);
              }}
            />
          )}

          {agenda.length === 0 && !formTambah && (
            <div className={gaya.kosong}>Belum ada agenda.</div>
          )}

          {agenda.map((a: ItemAgenda) =>
            sedangEdit === a.id ? (
              <FormAgenda
                key={a.id}
                awal={{ judul: a.judul, jam: a.jam ?? '', warna: a.warna }}
                onBatal={() => setSedangEdit(null)}
                onSimpan={(n) => {
                  ubahAgenda(a.id, { judul: n.judul, jam: n.jam || null, warna: n.warna });
                  setSedangEdit(null);
                }}
              />
            ) : (
              <div key={a.id} className={gaya.item}>
                <span className={gaya.bar} style={{ background: `var(--agenda-${a.warna})` }} />
                <button
                  type="button"
                  className={gaya.isiItem}
                  onClick={() => setSedangEdit(a.id)}
                  title="Klik untuk ubah"
                >
                  <span className={gaya.jamItem}>{a.jam ?? 'Seharian'}</span>
                  <span className={gaya.judulItem}>{a.judul}</span>
                </button>
                <button
                  type="button"
                  className={gaya.hapus}
                  aria-label={`Hapus agenda ${a.judul}`}
                  onClick={() => hapusAgenda(a.id)}
                >
                  <Ikon nama="tutup" />
                </button>
              </div>
            ),
          )}
        </div>

        <div className={gaya.footer}>{footerLibur(hariIni)}</div>
      </div>
    </BingkaiWidget>
  );
}
