'use client';

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { DAFTAR_LATAR, NAMA_LATAR } from '@/adegan/latar/daftar';
import { useViewport } from '@/kait/useViewport';
import { PILIHAN_JEDA_LATAR } from '@/logika/gantiLatar';
import type { JarakTaskbar, PosisiDok } from '@/logika/tataLetak';
import type { IdTetap } from '@/logika/widgetTetap';
import Masukan from '@/komponen/ui/Masukan';
import PilihGambar from '@/komponen/ui/PilihGambar';
import Modal from '@/komponen/ui/Modal';
import Saklar from '@/komponen/ui/Saklar';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import { bunyiSelesai } from '@/layanan/audio';
import { bacaFileCadangan, ekspor, hapusSemuaData, terapkanImpor } from '@/layanan/cadanganData';
import { gantiJenisLatar, PILIHAN_JENIS_LATAR } from '@/layanan/jenisLatar';
import { mintaIzinJikaPerlu, statusIzin, type StatusIzin } from '@/layanan/notifikasi';
import { perbaruiCuaca } from '@/layanan/penjadwalCuaca';
import { cariKota, type HasilKota } from '@/layanan/openMeteo';
import { useCatatan } from '@/penyimpanan/catatan';
import { useCuacaStore } from '@/penyimpanan/cuaca';
import { usePengaturan, type TemaPanel } from '@/penyimpanan/pengaturan';
import { usePomodoro } from '@/penyimpanan/pomodoro';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { useToast } from '@/penyimpanan/toast';
import paket from '../../../package.json';
import gaya from './Pengaturan.module.css';

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className={gaya.bagian}>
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

type HalamanPengaturan = 'tampilan' | 'fokus' | 'cuaca' | 'data';

const HALAMAN: { id: HalamanPengaturan; label: string }[] = [
  { id: 'tampilan', label: 'Tampilan' },
  { id: 'fokus', label: 'Fokus' },
  { id: 'cuaca', label: 'Cuaca' },
  { id: 'data', label: 'Data' },
];

const PILIHAN_TEMA: { id: TemaPanel; label: string }[] = [
  { id: 'otomatis', label: 'Otomatis' },
  { id: 'terang', label: 'Terang' },
  { id: 'gelap', label: 'Gelap' },
];

const PILIHAN_DOK: { id: PosisiDok; label: string }[] = [
  { id: 'kanan', label: 'Samping kanan' },
  { id: 'atas', label: 'Atas' },
  { id: 'bawah', label: 'Bawah' },
];

const PILIHAN_TASKBAR: { id: JarakTaskbar; label: string }[] = [
  { id: 'otomatis', label: 'Otomatis' },
  { id: '0', label: 'Tanpa jarak' },
  { id: '48', label: '48 piksel' },
  { id: '72', label: '72 piksel' },
  { id: '96', label: '96 piksel' },
];

function PilihLatar() {
  const latar = usePengaturan((s) => s.latar);
  const jeda = usePengaturan((s) => s.jedaLatar);
  const ubah = usePengaturan((s) => s.ubah);
  const jenis = usePengaturan((s) => s.jenisLatar);
  const pilihJenis = (
    <Tab
      pilihan={PILIHAN_JENIS_LATAR}
      aktif={jenis}
      onPilih={gantiJenisLatar}
      label="Jenis latar"
    />
  );
  if (jenis === 'gambar')
    return (
      <Bagian judul="Latar">
        {pilihJenis}
        <div>
          <PilihGambar />
        </div>
        <div className={gaya.catatan}>
          Gambar hanya disimpan di browser ini dan tidak ikut cadangan.
        </div>
      </Bagian>
    );
  return (
    <Bagian judul="Latar">
      {pilihJenis}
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

const WIDGET_TETAP: { id: IdTetap; label: string }[] = [
  { id: 'kontribusi', label: 'Kontribusi GitHub' },
  { id: 'token', label: 'Token AI' },
  { id: 'hariIni', label: 'Hari ini (agenda dan tugas)' },
  { id: 'komputer', label: 'Komputer (CPU, GPU, RAM)' },
];

function PilihWidget() {
  const tetap = usePengaturan((s) => s.widgetTetap);
  const detik = usePengaturan((s) => s.tampilkanDetik);
  const ubah = usePengaturan((s) => s.ubah);
  const jam = useTataLetak((s) => s.widget.jam?.terlihat ?? false);
  const ubahTata = useTataLetak((s) => s.ubah);
  return (
    <Bagian judul="Widget">
      <Saklar label="Jam dan cuaca" nilai={jam} onUbah={(v) => ubahTata('jam', { terlihat: v })} />
      <Saklar label="Tampilkan detik" nilai={detik} onUbah={(v) => ubah({ tampilkanDetik: v })} />
      {WIDGET_TETAP.map(({ id, label }) => (
        <Saklar
          key={id}
          label={label}
          nilai={tetap[id]}
          onUbah={(v) => ubah({ widgetTetap: { ...tetap, [id]: v } })}
        />
      ))}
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
    <Bagian judul="Lokasi">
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
  const viewport = useViewport();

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
    useTataLetak.getState().aturUlang(viewport, ids);
    useToast.getState().tampilkan('Tata letak diatur ulang.');
    onTutup();
  }

  return (
    <Bagian judul="Cadangan">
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

function Halaman({ aktif, children }: { aktif: boolean; children: ReactNode }) {
  return (
    <div className={gaya.halaman} role="tabpanel" hidden={!aktif}>
      {children}
    </div>
  );
}

export default function Pengaturan({ onTutup }: { onTutup: () => void }) {
  const p = usePengaturan();
  const pixel = p.jenisLatar === 'pixel';
  const modeUji = usePomodoro((s) => s.modeUji);
  const alihUji = usePomodoro((s) => s.alihUji);
  const [halaman, setHalaman] = useState<HalamanPengaturan>('tampilan');
  const [izin, setIzin] = useState<StatusIzin>(statusIzin);
  const [impor, setImpor] = useState<Record<string, string> | null>(null);
  const [hapus, setHapus] = useState(false);
  const [ketik, setKetik] = useState('');
  const [sistemKurangi] = useState<boolean>(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  function mintaIzin() {
    mintaIzinJikaPerlu();
    setTimeout(() => setIzin(statusIzin()), 300);
    setTimeout(() => setIzin(statusIzin()), 3000);
  }

  function tutupHapus() {
    setHapus(false);
    setKetik('');
  }

  return (
    <>
      <Modal judul="Pengaturan" onTutup={onTutup} lebar={440} samping>
        <div className={gaya.tab}>
          <Tab pilihan={HALAMAN} aktif={halaman} onPilih={setHalaman} label="Halaman pengaturan" />
        </div>

        <Halaman aktif={halaman === 'tampilan'}>
          <PilihLatar />
          <PilihWidget />
          <Bagian judul="Panel">
            <Pilih
              label="Tema panel"
              nilai={p.tema}
              pilihan={PILIHAN_TEMA}
              onUbah={(v) => p.ubah({ tema: v || 'otomatis' })}
            />
            {pixel && (
              <Saklar
                label="Redupkan latar saat gelap"
                nilai={p.redupkanLatar}
                onUbah={(v) => p.ubah({ redupkanLatar: v })}
              />
            )}
            <Saklar
              label="Kurangi animasi"
              nilai={p.kurangiAnimasi ?? sistemKurangi}
              onUbah={(v) => p.ubah({ kurangiAnimasi: v })}
            />
          </Bagian>
          <Bagian judul="Dok">
            <Pilih
              label="Posisi dok"
              nilai={p.posisiDok}
              pilihan={PILIHAN_DOK}
              onUbah={(v) => p.ubah({ posisiDok: v || 'kanan' })}
            />
            <Pilih
              label="Jarak dari taskbar"
              nilai={p.jarakTaskbar}
              pilihan={PILIHAN_TASKBAR}
              onUbah={(v) => p.ubah({ jarakTaskbar: v || 'otomatis' })}
            />
          </Bagian>
          <Bagian judul="Panggilan">
            <Baris label="Nama">
              <Masukan
                value={p.nama}
                maxLength={24}
                onChange={(e) => p.ubah({ nama: e.target.value })}
              />
            </Baris>
            {pixel && (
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
            )}
          </Bagian>
        </Halaman>

        <Halaman aktif={halaman === 'fokus'}>
          <Bagian judul="Durasi">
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
            <Saklar label="Mode uji (10 detik)" nilai={modeUji} onUbah={alihUji} />
          </Bagian>
          <Bagian judul="Tanda selesai">
            <Saklar label="Bunyikan" nilai={p.suara} onUbah={(v) => p.ubah({ suara: v })} />
            <Pilih
              label="Bunyi selesai"
              nilai={p.bunyi}
              pilihan={[
                { id: 'berkas', label: 'Naik level' },
                { id: 'chiptune', label: 'Chiptune' },
              ]}
              onUbah={(v) => p.ubah({ bunyi: v === 'chiptune' ? 'chiptune' : 'berkas' })}
            />
            <div className={gaya.tombolData}>
              <Tombol onClick={() => bunyiSelesai(true, p.bunyi)}>Uji bunyi</Tombol>
              <Tombol onClick={mintaIzin} disabled={izin === 'tidak didukung'}>
                Izinkan notifikasi
              </Tombol>
            </div>
            <div className={gaya.catatan}>Izin notifikasi: {izin}</div>
          </Bagian>
        </Halaman>

        <Halaman aktif={halaman === 'cuaca'}>
          <LokasiCuaca />
          {pixel && (
            <div className={gaya.catatan}>
              Ingin mengganti waktu atau cuaca di pemandangan? Buka Suasana di dok.
            </div>
          )}
        </Halaman>

        <Halaman aktif={halaman === 'data'}>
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
        </Halaman>
      </Modal>
      {impor && (
        <Modal judul="Impor cadangan" lebar={400} onTutup={() => setImpor(null)}>
          <p>Data saat ini akan diganti. Lanjutkan?</p>
          <div className={gaya.tombolData}>
            <Tombol varian="utama" onClick={() => terapkanImpor(impor)}>
              Lanjutkan
            </Tombol>
            <Tombol onClick={() => setImpor(null)}>Batal</Tombol>
          </div>
        </Modal>
      )}
      {hapus && (
        <Modal judul="Hapus semua data" lebar={400} onTutup={tutupHapus}>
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
            <Tombol
              varian="utama"
              disabled={ketik !== 'HAPUS'}
              onClick={() => void hapusSemuaData()}
            >
              Hapus sekarang
            </Tombol>
            <Tombol onClick={tutupHapus}>Batal</Tombol>
          </div>
        </Modal>
      )}
    </>
  );
}
