'use client';

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { DAFTAR_LATAR, NAMA_LATAR } from '@/adegan/latar/daftar';
import { PILIHAN_JEDA_LATAR } from '@/logika/gantiLatar';
import Masukan from '@/komponen/ui/Masukan';
import Modal from '@/komponen/ui/Modal';
import Rentang from '@/komponen/ui/Rentang';
import Tombol from '@/komponen/ui/Tombol';
import { bunyiSelesai } from '@/layanan/audio';
import { bacaFileCadangan, ekspor, hapusSemuaData, terapkanImpor } from '@/layanan/cadanganData';
import { mintaIzinJikaPerlu, statusIzin, type StatusIzin } from '@/layanan/notifikasi';
import { perbaruiCuaca } from '@/layanan/penjadwalCuaca';
import { cariKota, type HasilKota } from '@/layanan/openMeteo';
import { useCatatan } from '@/penyimpanan/catatan';
import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan, type TemaPanel } from '@/penyimpanan/pengaturan';
import { usePratinjau, type PratinjauCuaca } from '@/penyimpanan/pratinjau';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { useToast } from '@/penyimpanan/toast';
import type { FaseWaktu } from '@/tipe';
import paket from '../../../package.json';
import gaya from './Pengaturan.module.css';

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className={gaya.bagian} data-bagian={judul}>
      <h3 className={gaya.judul}>{judul}</h3>
      {children}
    </section>
  );
}

function Baris({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={gaya.baris}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Saklar({
  label,
  nilai,
  onUbah,
}: {
  label: string;
  nilai: boolean;
  onUbah: (v: boolean) => void;
}) {
  return (
    <label className={gaya.saklar}>
      <input
        type="checkbox"
        role="switch"
        checked={nilai}
        onChange={(e) => onUbah(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

function Angka({
  label,
  nilai,
  min,
  maks,
  onUbah,
}: {
  label: string;
  nilai: number;
  min: number;
  maks: number;
  onUbah: (n: number) => void;
}) {
  const [teks, setTeks] = useState<string | null>(null);
  return (
    <Baris label={label}>
      <input
        className={gaya.angka}
        type="number"
        min={min}
        max={maks}
        value={teks ?? String(nilai)}
        onChange={(e) => {
          setTeks(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value !== '' && Number.isInteger(n) && n >= min && n <= maks) onUbah(n);
        }}
        onBlur={() => setTeks(null)}
      />
    </Baris>
  );
}

function Pilih<T extends string>({
  label,
  nilai,
  pilihan,
  onUbah,
}: {
  label: string;
  nilai: T | '';
  pilihan: { id: T | ''; label: string }[];
  onUbah: (v: T | '') => void;
}) {
  return (
    <Baris label={label}>
      <select
        className={gaya.pilih}
        value={nilai}
        onChange={(e) => onUbah(e.target.value as T | '')}
      >
        {pilihan.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </Baris>
  );
}

const DAFTAR_BAGIAN = [
  'Latar',
  'Tampilan',
  'Profil',
  'Lokasi & cuaca',
  'Pomodoro',
  'Suara suasana',
  'Data',
  'Tentang',
];

const PILIHAN_TEMA: { id: TemaPanel; label: string }[] = [
  { id: 'otomatis', label: 'Otomatis (gelap saat malam)' },
  { id: 'terang', label: 'Terang' },
  { id: 'gelap', label: 'Gelap' },
];

const PILIHAN_FASE: { id: FaseWaktu | ''; label: string }[] = [
  { id: '', label: 'Otomatis' },
  { id: 'pagi', label: 'Pagi' },
  { id: 'siang', label: 'Siang' },
  { id: 'sore', label: 'Sore' },
  { id: 'malam', label: 'Malam' },
];

const PILIHAN_CUACA: { id: PratinjauCuaca | ''; label: string }[] = [
  { id: '', label: 'Otomatis' },
  { id: 'cerah', label: 'Cerah' },
  { id: 'berawan', label: 'Berawan' },
  { id: 'hujan-ringan', label: 'Hujan ringan' },
  { id: 'hujan-lebat', label: 'Hujan lebat' },
  { id: 'badai', label: 'Badai' },
  { id: 'kabut', label: 'Kabut' },
];

function PilihLatar() {
  const latar = usePengaturan((s) => s.latar);
  const jeda = usePengaturan((s) => s.jedaLatar);
  const ubah = usePengaturan((s) => s.ubah);
  return (
    <Bagian judul="Latar">
      <div className={gaya.latar} role="radiogroup" aria-label="Pilihan latar">
        {DAFTAR_LATAR.map((id) => (
          <label key={id} data-aktif={id === latar ? '1' : '0'}>
            <input
              type="radio"
              name="latar"
              checked={id === latar}
              onChange={() => ubah({ latar: id, latarSejak: Date.now() })}
            />
            <span
              className={`${gaya.gambarLatar} piksel`}
              style={{ backgroundImage: `url(/aset/latar/${id}-kecil.png)` }}
            />
            <span>{NAMA_LATAR[id]}</span>
          </label>
        ))}
      </div>
      <Pilih
        label="Ganti otomatis"
        nilai={jeda}
        pilihan={PILIHAN_JEDA_LATAR}
        onUbah={(v) => ubah({ jedaLatar: v || 'mati', latarSejak: Date.now() })}
      />
    </Bagian>
  );
}

type StatusCari = 'diam' | 'mencari' | 'kosong' | 'gagal';

function LokasiCuaca() {
  const lokasi = usePengaturan((s) => s.lokasi);
  const ubah = usePengaturan((s) => s.ubah);
  const dataCuaca = useCuacaStore((s) => s.data);
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState<HasilKota[]>([]);
  const [status, setStatus] = useState<StatusCari>('diam');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nomor = useRef(0);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function saatKetik(nilai: string) {
    setKata(nilai);
    if (timer.current) clearTimeout(timer.current);
    nomor.current++;
    const saya = nomor.current;
    if (nilai.trim().length < 2) {
      setHasil([]);
      setStatus('diam');
      return;
    }
    timer.current = setTimeout(() => {
      setStatus('mencari');
      cariKota(nilai.trim())
        .then((h) => {
          if (saya !== nomor.current) return;
          setHasil(h);
          setStatus(h.length === 0 ? 'kosong' : 'diam');
        })
        .catch(() => {
          if (saya !== nomor.current) return;
          setHasil([]);
          setStatus('gagal');
        });
    }, 400);
  }

  function pilih(h: HasilKota) {
    ubah({
      lokasi: { mode: 'kota', kota: { nama: h.nama, lat: h.lat, lon: h.lon, label: h.nama } },
    });
    setKata('');
    setHasil([]);
    setStatus('diam');
  }

  const labelSaatIni =
    dataCuaca?.lokasiLabel ??
    (lokasi.mode === 'kota' && lokasi.kota ? lokasi.kota.label : 'belum ditentukan');

  return (
    <Bagian judul="Lokasi & cuaca">
      <div className={gaya.radio} role="radiogroup" aria-label="Sumber lokasi">
        <label>
          <input
            type="radio"
            name="mode-lokasi"
            checked={lokasi.mode === 'otomatis'}
            onChange={() => ubah({ lokasi: { ...lokasi, mode: 'otomatis' } })}
          />
          <span>Otomatis (GPS)</span>
        </label>
        <label>
          <input
            type="radio"
            name="mode-lokasi"
            checked={lokasi.mode === 'kota'}
            onChange={() => ubah({ lokasi: { ...lokasi, mode: 'kota' } })}
          />
          <span>Kota pilihan</span>
        </label>
      </div>
      <Baris label="Cari kota">
        <Masukan
          value={kata}
          placeholder="Ketik nama kota"
          onChange={(e) => saatKetik(e.target.value)}
        />
      </Baris>
      {status === 'mencari' && <div className={gaya.catatan}>Mencari…</div>}
      {status === 'kosong' && <div className={gaya.catatan}>Kota tidak ditemukan.</div>}
      {status === 'gagal' && <div className={gaya.catatan}>Gagal mencari kota.</div>}
      {hasil.length > 0 && (
        <ul className={gaya.hasil}>
          {hasil.map((h) => (
            <li key={`${h.nama}-${h.lat}-${h.lon}`}>
              <button type="button" onClick={() => pilih(h)}>
                {[h.nama, h.provinsi, h.negara].filter(Boolean).join(', ')}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div>Lokasi saat ini: {labelSaatIni}</div>
      <div>
        <Tombol onClick={() => void perbaruiCuaca(true)}>Perbarui cuaca sekarang</Tombol>
      </div>
    </Bagian>
  );
}

function Data({
  onTutup,
  onImpor,
  onHapus,
}: {
  onTutup: () => void;
  onImpor: (data: Record<string, string>) => void;
  onHapus: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  async function saatPilihFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const hasil = await bacaFileCadangan(file);
    if (hasil.valid) onImpor(hasil.data);
    else useToast.getState().tampilkan('File cadangan tidak valid.');
  }

  function aturUlangTata() {
    const ids = useCatatan.getState().daftar.map((c) => c.id);
    useTataLetak.getState().aturUlang(window.innerWidth, window.innerHeight, ids);
    useToast.getState().tampilkan('Tata letak diatur ulang.');
    onTutup();
  }

  return (
    <Bagian judul="Data">
      <div className={gaya.tombolData}>
        <Tombol onClick={ekspor}>Ekspor cadangan</Tombol>
        <Tombol onClick={() => fileRef.current?.click()}>Impor cadangan</Tombol>
        <Tombol onClick={aturUlangTata}>Atur ulang tata letak</Tombol>
        <Tombol onClick={onHapus}>Hapus semua data</Tombol>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        aria-label="Berkas cadangan"
        onChange={(e) => void saatPilihFile(e)}
      />
    </Bagian>
  );
}

export default function Pengaturan({ onTutup }: { onTutup: () => void }) {
  const p = usePengaturan();
  const pratinjau = usePratinjau();
  const isi = useRef<HTMLDivElement>(null);
  const lewatiGulir = useRef(false);
  const [bagian, setBagian] = useState(DAFTAR_BAGIAN[0]);
  const [izin, setIzin] = useState<StatusIzin>(statusIzin);
  const [impor, setImpor] = useState<Record<string, string> | null>(null);
  const [hapus, setHapus] = useState(false);
  const [ketik, setKetik] = useState('');
  const [sistemKurangi] = useState<boolean>(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const kurangi = p.kurangiAnimasi ?? sistemKurangi;
  const teksIzin =
    izin === 'diizinkan'
      ? 'diizinkan'
      : izin === 'ditolak'
        ? 'ditolak'
        : izin === 'belum'
          ? 'belum'
          : 'tidak didukung';

  function mintaIzin() {
    mintaIzinJikaPerlu();
    setTimeout(() => setIzin(statusIzin()), 300);
    setTimeout(() => setIzin(statusIzin()), 3000);
  }

  function keBagian(nama: string) {
    const sasaran = isi.current?.querySelector<HTMLElement>(`[data-bagian="${nama}"]`);
    if (!sasaran || !isi.current) return;
    isi.current.scrollTop = sasaran.offsetTop - 14;
    setBagian(nama);
    lewatiGulir.current = true;
  }

  function saatGulir() {
    const el = isi.current;
    if (!el) return;
    if (lewatiGulir.current) {
      lewatiGulir.current = false;
      return;
    }
    const semua = [...el.querySelectorAll<HTMLElement>('[data-bagian]')];
    const kini = semua.filter((b) => b.offsetTop <= el.scrollTop + 60).pop() ?? semua[0];
    setBagian(kini.dataset.bagian!);
  }

  function tutupHapus() {
    setHapus(false);
    setKetik('');
  }

  return (
    <>
      <Modal judul="PENGATURAN" onTutup={onTutup} lebar={720} rapat>
        <div className={gaya.tataan}>
          <nav className={gaya.navigasi} aria-label="Bagian pengaturan">
            {DAFTAR_BAGIAN.map((b) => (
              <button key={b} type="button" aria-current={b === bagian} onClick={() => keBagian(b)}>
                {b}
              </button>
            ))}
          </nav>
          <div ref={isi} className={gaya.isi} onScroll={saatGulir}>
            <PilihLatar />

            <Bagian judul="Tampilan">
              <Pilih
                label="Tema panel"
                nilai={p.tema}
                pilihan={PILIHAN_TEMA}
                onUbah={(v) => p.ubah({ tema: v || 'otomatis' })}
              />
              <Saklar
                label="Kurangi animasi"
                nilai={kurangi}
                onUbah={(v) => p.ubah({ kurangiAnimasi: v })}
              />
              <Saklar
                label="Tampilkan detik"
                nilai={p.tampilkanDetik}
                onUbah={(v) => p.ubah({ tampilkanDetik: v })}
              />
              <div className={gaya.catatan}>Pratinjau adegan (tidak disimpan)</div>
              <Pilih
                label="Fase waktu"
                nilai={pratinjau.fase ?? ''}
                pilihan={PILIHAN_FASE}
                onUbah={(v) => pratinjau.setFase(v === '' ? null : v)}
              />
              <Pilih
                label="Cuaca"
                nilai={pratinjau.cuaca ?? ''}
                pilihan={PILIHAN_CUACA}
                onUbah={(v) => pratinjau.setCuaca(v === '' ? null : v)}
              />
            </Bagian>

            <Bagian judul="Profil">
              <Baris label="Nama">
                <Masukan
                  value={p.nama}
                  maxLength={24}
                  onChange={(e) => p.ubah({ nama: e.target.value })}
                />
              </Baris>
              <Baris label="Nama kucing">
                <Masukan
                  value={p.namaKucing}
                  maxLength={16}
                  onChange={(e) => p.ubah({ namaKucing: e.target.value })}
                  onBlur={() => {
                    if (!p.namaKucing.trim()) p.ubah({ namaKucing: 'Oyen' });
                  }}
                />
              </Baris>
            </Bagian>

            <LokasiCuaca />

            <Bagian judul="Pomodoro">
              <Angka
                label="Fokus (menit)"
                nilai={p.durasi.fokus}
                min={1}
                maks={90}
                onUbah={(n) => p.ubah({ durasi: { ...p.durasi, fokus: n } })}
              />
              <Angka
                label="Istirahat (menit)"
                nilai={p.durasi.istirahat}
                min={1}
                maks={30}
                onUbah={(n) => p.ubah({ durasi: { ...p.durasi, istirahat: n } })}
              />
              <Angka
                label="Istirahat panjang (menit)"
                nilai={p.durasi.panjang}
                min={1}
                maks={60}
                onUbah={(n) => p.ubah({ durasi: { ...p.durasi, panjang: n } })}
              />
              <Angka
                label="Istirahat panjang setiap (sesi)"
                nilai={p.intervalPanjang}
                min={2}
                maks={8}
                onUbah={(n) => p.ubah({ intervalPanjang: n })}
              />
              <Saklar
                label="Mulai otomatis sesi berikutnya"
                nilai={p.mulaiOtomatis}
                onUbah={(v) => p.ubah({ mulaiOtomatis: v })}
              />
              <Saklar label="Suara" nilai={p.suara} onUbah={(v) => p.ubah({ suara: v })} />
              <Pilih
                label="Bunyi selesai"
                nilai={p.bunyi}
                pilihan={[
                  { id: 'berkas', label: 'Naik level' },
                  { id: 'chiptune', label: 'Chiptune' },
                ]}
                onUbah={(v) => p.ubah({ bunyi: v === 'chiptune' ? 'chiptune' : 'berkas' })}
              />
              <div className={gaya.baris}>
                <Tombol onClick={() => bunyiSelesai(true, p.bunyi)}>Uji bunyi</Tombol>
                <span />
              </div>
              <div className={gaya.baris}>
                <Tombol onClick={mintaIzin} disabled={izin === 'tidak didukung'}>
                  Izinkan notifikasi
                </Tombol>
                <span>Status: {teksIzin}</span>
              </div>
            </Bagian>

            <Bagian judul="Suara suasana">
              <Saklar
                label="Suara hujan & kota"
                nilai={p.suasana}
                onUbah={(v) => p.ubah({ suasana: v })}
              />
              <Baris label="Volume suasana">
                <Rentang
                  max={100}
                  nilai={Math.round(p.volumeSuasana * 100)}
                  disabled={!p.suasana}
                  onChange={(e) => p.ubah({ volumeSuasana: Number(e.target.value) / 100 })}
                />
              </Baris>
              <div className={gaya.catatan}>
                Mengikuti cuaca di adegan: desis dan rintik hujan, guntur saat kilat, serta lalu
                lintas kota.
              </div>
            </Bagian>

            <Data onTutup={onTutup} onImpor={setImpor} onHapus={() => setHapus(true)} />

            <Bagian judul="Tentang">
              <div>Desktop Pixel v{paket.version}</div>
              <div>
                Data cuaca:{' '}
                <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
                  Open-Meteo.com (CC BY 4.0)
                </a>
              </div>
              <div>Gaya visual terinspirasi karya pixel art Kirokaze.</div>
            </Bagian>
          </div>
        </div>
      </Modal>
      {impor && (
        <Modal judul="IMPOR CADANGAN" lebar={380} onTutup={() => setImpor(null)}>
          <p>Data saat ini akan diganti. Lanjutkan?</p>
          <div className={gaya.tombolData}>
            <Tombol onClick={() => terapkanImpor(impor)}>Lanjutkan</Tombol>
            <Tombol onClick={() => setImpor(null)}>Batal</Tombol>
          </div>
        </Modal>
      )}
      {hapus && (
        <Modal
          judul="HAPUS SEMUA DATA"
          warnaJudul="var(--judul-pomodoro)"
          lebar={380}
          onTutup={tutupHapus}
        >
          <p>
            Semua tugas, catatan, agenda, jurnal, dan pengaturan akan dihapus. Ketik HAPUS untuk
            melanjutkan.
          </p>
          <Masukan
            aria-label="Ketik HAPUS"
            value={ketik}
            onChange={(e) => setKetik(e.target.value)}
          />
          <div className={gaya.tombolData}>
            <Tombol disabled={ketik !== 'HAPUS'} onClick={hapusSemuaData}>
              Hapus sekarang
            </Tombol>
            <Tombol onClick={tutupHapus}>Batal</Tombol>
          </div>
        </Modal>
      )}
    </>
  );
}
