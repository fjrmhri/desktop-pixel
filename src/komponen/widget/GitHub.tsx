'use client';

import { useEffect, useState, type FormEvent } from 'react';
import BingkaiWidget from '@/komponen/ui/BingkaiWidget';
import Ikon from '@/komponen/ui/Ikon';
import Masukan from '@/komponen/ui/Masukan';
import Tab from '@/komponen/ui/Tab';
import Tombol from '@/komponen/ui/Tombol';
import type { NamaIkon } from '@/adegan/sprite/ikon';
import { useJam } from '@/kait/useJam';
import { mulaiPenjadwalGithub, perbaruiGithub } from '@/layanan/github';
import { akunSah, formatLalu, type DataRepo, type RingkasanCi } from '@/logika/github';
import { useGithub, usePilihanGithub } from '@/penyimpanan/github';
import { useTataLetak } from '@/penyimpanan/tataLetak';
import { ukuranProps } from './ukuran';
import gaya from './GitHub.module.css';

type Bagian = 'commit' | 'pr' | 'issue';

const IKON_CI: Record<RingkasanCi['status'], NamaIkon> = {
  lulus: 'centang',
  gagal: 'tutup',
  berjalan: 'muatUlang',
  kosong: 'ciutkan',
};

function teksCi({ status, jumlah, sorotan }: RingkasanCi): string {
  if (status === 'kosong') return 'Belum ada CI';
  if (status === 'lulus') return `CI lulus (${jumlah} pemeriksaan)`;
  return `CI ${status}: ${sorotan.join(', ')}`;
}

function FormAkun({ onSelesai }: { onSelesai: () => void }) {
  const akun = usePilihanGithub((s) => s.akun);
  const [nilai, setNilai] = useState(akun);
  const sah = akunSah(nilai.trim());

  function simpan(e: FormEvent) {
    e.preventDefault();
    if (!sah) return;
    if (nilai.trim() !== akun) usePilihanGithub.getState().pilihAkun(nilai.trim());
    onSelesai();
  }

  return (
    <form className={gaya.form} onSubmit={simpan}>
      <Masukan
        aria-label="Akun atau organisasi GitHub"
        autoFocus
        maxLength={39}
        spellCheck={false}
        value={nilai}
        onChange={(e) => setNilai(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onSelesai()}
      />
      <Tombol type="submit" disabled={!sah}>
        Simpan
      </Tombol>
    </form>
  );
}

function Daftar({ data, bagian, jam }: { data: DataRepo; bagian: Bagian; jam: number }) {
  const baris =
    bagian === 'commit'
      ? data.commit.map((c) => ({
          kunci: c.sha,
          url: c.url,
          judul: c.judul,
          rincian: `${c.sha.slice(0, 7)} · ${c.penulis}`,
          waktu: c.waktu,
        }))
      : data[bagian].map((i) => ({
          kunci: String(i.nomor),
          url: i.url,
          judul: i.judul,
          rincian: `#${i.nomor}${i.draf ? ' · draf' : ''}`,
          waktu: i.waktu,
        }));
  if (baris.length === 0) {
    const nama = { commit: 'commit', pr: 'PR terbuka', issue: 'issue terbuka' }[bagian];
    return <p className={gaya.kosong}>Tidak ada {nama}.</p>;
  }
  return (
    <ul className={gaya.daftar}>
      {baris.map((b) => (
        <li key={b.kunci}>
          <a href={b.url} target="_blank" rel="noopener noreferrer" title={b.judul}>
            <span>{b.judul}</span>
            <small>
              {b.rincian} · {formatLalu(b.waktu, jam)}
            </small>
          </a>
        </li>
      ))}
    </ul>
  );
}

function IsiGithub() {
  const jam = useJam(30_000);
  const { akun, repo, pilihRepo } = usePilihanGithub();
  const { daftar, kunci, data: tersimpan, tundaSampai, memuat, galat } = useGithub();
  const [bagian, setBagian] = useState<Bagian>('commit');
  const [ubahAkun, setUbahAkun] = useState(false);

  useEffect(() => mulaiPenjadwalGithub(), []);

  const data = kunci === `${akun}/${repo}` ? tersimpan : null;
  const daftarRepo = daftar?.akun === akun ? daftar.isi.map((r) => r.nama) : [];
  const pilihan = repo && !daftarRepo.includes(repo) ? [repo, ...daftarRepo] : daftarRepo;
  const tambah = data?.terpotong ? '+' : '';

  const pesanGalat =
    galat === 'batas'
      ? `Batas permintaan GitHub habis. Coba lagi ${new Date(tundaSampai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}.`
      : galat === 'tidakAda'
        ? 'Akun atau repo publik tidak ditemukan.'
        : galat === 'jaringan'
          ? 'GitHub tidak bisa dihubungi.'
          : null;

  return (
    <div className={gaya.isi}>
      {ubahAkun ? (
        <FormAkun onSelesai={() => setUbahAkun(false)} />
      ) : (
        <div className={gaya.pilih}>
          <Tombol
            className={gaya.akun}
            title="Ganti akun"
            aria-label={`Ganti akun GitHub, sekarang ${akun}`}
            onClick={() => setUbahAkun(true)}
          >
            {akun}
          </Tombol>
          <select
            aria-label="Repo GitHub"
            value={repo}
            disabled={pilihan.length === 0}
            onChange={(e) => pilihRepo(e.target.value)}
          >
            {pilihan.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
      )}

      {data && (
        <>
          <a
            className={gaya.ci}
            data-ci={data.ci.status}
            href={data.commit[0]?.url ?? `https://github.com/${akun}/${repo}`}
            target="_blank"
            rel="noopener noreferrer"
            title={teksCi(data.ci)}
          >
            <Ikon nama={IKON_CI[data.ci.status]} />
            <span>{teksCi(data.ci)}</span>
          </a>
          <Tab
            label="Isi panel GitHub"
            aktif={bagian}
            onPilih={setBagian}
            pilihan={[
              { id: 'commit', label: 'Commit' },
              { id: 'pr', label: `PR ${data.pr.length}${tambah}` },
              { id: 'issue', label: `Issue ${data.issue.length}${tambah}` },
            ]}
          />
          <Daftar data={data} bagian={bagian} jam={jam} />
        </>
      )}
      {!data && !pesanGalat && (
        <p className={gaya.kosong}>
          {memuat || pilihan.length > 0 ? 'Memuat dari GitHub...' : 'Tidak ada repo publik.'}
        </p>
      )}

      <div className={gaya.kaki}>
        <span role="status">
          {pesanGalat ?? (data ? `Diperbarui ${formatLalu(data.diambilPada, jam)}` : '')}
        </span>
        <Tombol
          varian="ikon"
          aria-label="Perbarui data GitHub"
          title="Perbarui"
          disabled={memuat}
          onClick={() => void perbaruiGithub(true)}
        >
          <Ikon nama="muatUlang" />
        </Tombol>
      </div>
    </div>
  );
}

export default function GitHub() {
  // Isi dipasang hanya saat panel tampil, sehingga panel tertutup tidak meminta data.
  const tampil = useTataLetak((s) => s.widget.github?.terlihat ?? false);
  if (!tampil) return null;
  return (
    <BingkaiWidget
      id="github"
      judul="GitHub"
      warnaJudul="var(--judul-github)"
      {...ukuranProps('github')}
    >
      <IsiGithub />
    </BingkaiWidget>
  );
}
