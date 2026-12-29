/**
 * Pembaca pemakaian token AI untuk panel Token di Desktop Pixel.
 *
 * Berjalan di komputer sendiri dan hanya melayani 127.0.0.1. Yang dikirim ke halaman hanya
 * tanggal, nama model, dan jumlah token; isi percakapan, nama proyek, dan kredensial tidak
 * dikirim. Semua berkas dibuka dalam mode baca.
 *
 * Sumber:
 * - Claude: transkrip JSONL di ~/.claude/projects (Claude Code di terminal dan tab Code Claude
 *   Desktop) serta sesi Cowork lokal bila ada.
 * - Antigravity: basis data SQLite percakapan di ~/.gemini/antigravity*.
 * Kontrak datanya sama dengan versi Rust di program/pemakaian-ai; ubah keduanya bersamaan.
 * Kedua format bersifat internal, jadi pembaruan aplikasinya dapat mengubah hasil bacaan.
 */
import { createReadStream, realpathSync } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PORT_BAWAAN = 43117;
export const JUMLAH_HARI = 30;
const ASAL_BAWAAN = ['https://desktop-pixel.vercel.app', 'http://localhost:3000'];
const UMUR_HASIL_MS = 30_000;
const LANGKAH_RINGKASAN = 23;

const dua = (n) => String(n).padStart(2, '0');
const tanggalLokal = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
};
const angka = (n) => (Number.isFinite(n) && n > 0 ? Number(n) : 0);

/** Awal hari lokal pertama yang masuk hitungan. */
function batasWaktu(sekarang) {
  const d = new Date(sekarang);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (JUMLAH_HARI - 1)).getTime();
}

// ---------------------------------------------------------------- Claude

/** Satu baris transkrip menjadi catatan pemakaian, atau null bila bukan jawaban model. */
export function uraiBarisClaude(baris) {
  if (!baris.includes('"usage"')) return null;
  let isi;
  try {
    isi = JSON.parse(baris);
  } catch {
    return null;
  }
  const pesan = isi?.message;
  const u = pesan?.usage;
  const waktu = Date.parse(isi?.timestamp);
  if (isi?.type !== 'assistant' || !u || !pesan.id || Number.isNaN(waktu)) return null;
  if (pesan.model === '<synthetic>') return null;
  return {
    kunci: `${pesan.id}:${isi.requestId ?? ''}`,
    waktu,
    model: String(pesan.model ?? 'tidak diketahui'),
    masuk: angka(u.input_tokens),
    keluar: angka(u.output_tokens),
    cacheTulis: angka(u.cache_creation_input_tokens),
    cacheBaca: angka(u.cache_read_input_tokens),
  };
}

/** Hanya `\n` yang memisahkan baris; readline Node.js 24 juga memotong di U+2028 dalam teks. */
async function* barisBerkas(berkas) {
  let sisa = '';
  for await (const potongan of createReadStream(berkas, 'utf8')) {
    const baris = (sisa + potongan).split('\n');
    sisa = baris.pop();
    yield* baris;
  }
  yield sisa;
}

async function bacaTranskrip(berkas) {
  const hasil = [];
  for await (const b of barisBerkas(berkas)) {
    const c = uraiBarisClaude(b);
    if (c) hasil.push(c);
  }
  return { catatan: gabungCatatan([hasil]) };
}

async function isiFolder(folder) {
  try {
    return await readdir(folder, { withFileTypes: true });
  } catch {
    return null;
  }
}

async function cariBerkas(folder, akhiran, kedalaman) {
  const hasil = [];
  for (const e of (await isiFolder(folder)) ?? []) {
    const p = path.join(folder, e.name);
    if (e.isFile() && akhiran.some((a) => e.name.endsWith(a))) hasil.push(p);
    else if (e.isDirectory() && kedalaman > 0) {
      hasil.push(...(await cariBerkas(p, akhiran, kedalaman - 1)));
    }
  }
  return hasil;
}

/** Folder `.claude/projects` di dalam folder sesi Cowork, paling dalam empat tingkat. */
async function cariProyekCowork(folder, kedalaman = 4) {
  const hasil = [];
  for (const e of (await isiFolder(folder)) ?? []) {
    if (!e.isDirectory()) continue;
    const p = path.join(folder, e.name);
    if (e.name === '.claude') hasil.push(path.join(p, 'projects'));
    else if (kedalaman > 0) hasil.push(...(await cariProyekCowork(p, kedalaman - 1)));
  }
  return hasil;
}

async function folderClaude({ rumah, env }) {
  const utama = path.join(env.CLAUDE_CONFIG_DIR || path.join(rumah, '.claude'), 'projects');
  const roaming = env.APPDATA || path.join(rumah, 'AppData', 'Roaming');
  const lokal = env.LOCALAPPDATA || path.join(rumah, 'AppData', 'Local');
  const induk = [path.join(roaming, 'Claude'), path.join(lokal, 'Claude-3p')];
  for (const e of (await isiFolder(path.join(lokal, 'Packages'))) ?? []) {
    if (e.isDirectory() && e.name.startsWith('Claude_')) {
      induk.push(path.join(lokal, 'Packages', e.name, 'LocalCache', 'Roaming', 'Claude'));
    }
  }
  const cowork = await Promise.all(
    induk.map((i) => cariProyekCowork(path.join(i, 'local-agent-mode-sessions'))),
  );
  return [utama, ...cowork.flat()];
}

// ----------------------------------------------------------- Antigravity

/** Pembaca protobuf minimal: daftar [nomor, nilai]; nilai berupa angka atau Uint8Array. */
export function uraiProto(data) {
  const hasil = [];
  let i = 0;
  const varint = () => {
    let nilai = 0;
    let kali = 1;
    for (;;) {
      if (i >= data.length) throw new Error('protobuf terpotong');
      const b = data[i++];
      nilai += (b & 127) * kali;
      if (b < 128) return nilai;
      kali *= 128;
    }
  };
  while (i < data.length) {
    const tanda = varint();
    const jenis = tanda % 8;
    const nomor = Math.floor(tanda / 8);
    if (jenis === 0) hasil.push([nomor, varint()]);
    else {
      const panjang = jenis === 2 ? varint() : jenis === 1 ? 8 : jenis === 5 ? 4 : -1;
      if (panjang < 0 || i + panjang > data.length) throw new Error('protobuf tidak dikenal');
      hasil.push([nomor, data.subarray(i, i + panjang)]);
      i += panjang;
    }
  }
  return hasil;
}

const ambil = (isi, nomor) => isi.find(([n]) => n === nomor)?.[1];
const pesan = (isi, nomor) => {
  const b = ambil(isi, nomor);
  return b instanceof Uint8Array ? uraiProto(b) : [];
};
const teks = (isi, nomor) => {
  const b = ambil(isi, nomor);
  return b instanceof Uint8Array ? new TextDecoder().decode(b) : '';
};
const waktuMs = (isi) => angka(ambil(isi, 1)) * 1000;

function tokenAntigravity(u) {
  return {
    masuk: angka(ambil(u, 2)),
    keluar: angka(ambil(u, 3)),
    cacheTulis: angka(ambil(u, 4)),
    cacheBaca: angka(ambil(u, 5)),
  };
}

function langkahPertama(akar) {
  const b = ambil(akar, 2);
  if (typeof b === 'number') return b;
  if (!b?.length) return null;
  let nilai = 0;
  let kali = 1;
  for (const x of b) {
    nilai += (x & 127) * kali;
    if (x < 128) break;
    kali *= 128;
  }
  return nilai;
}

async function bacaPercakapan(berkas) {
  if (berkas.endsWith('.pb')) return { catatan: [], takTerbaca: true };
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(berkas, { readOnly: true });
  try {
    db.exec('PRAGMA busy_timeout = 1000');
    const nama = path.basename(berkas, '.db');
    const langkah = db.prepare('SELECT metadata FROM steps WHERE idx = ?');
    const hasil = [];
    let modelAkhir = 'tidak diketahui';
    for (const baris of db.prepare('SELECT idx, data FROM gen_metadata ORDER BY idx').iterate()) {
      const akar = uraiProto(baris.data);
      const obrolan = pesan(akar, 1);
      const u = pesan(obrolan, 4);
      const token = tokenAntigravity(u);
      if (!token.masuk && !token.keluar && !token.cacheBaca) continue;
      let waktu = waktuMs(pesan(pesan(obrolan, 9), 4));
      if (!waktu) {
        const l = langkahPertama(akar);
        const m = l === null ? null : langkah.get(l)?.metadata;
        if (m) waktu = waktuMs(pesan(uraiProto(m), 1));
      }
      modelAkhir = teks(obrolan, 21) || teks(obrolan, 19) || modelAkhir;
      hasil.push({
        kunci: teks(u, 11) || `${nama}:${baris.idx}`,
        waktu,
        model: modelAkhir,
        ...token,
      });
    }
    // Peringkasan konteks memakai model juga, tetapi dicatat pada langkah, bukan gen_metadata.
    const ringkasan = db.prepare('SELECT idx, metadata FROM steps WHERE step_type = ?');
    for (const baris of ringkasan.all(LANGKAH_RINGKASAN)) {
      if (!baris.metadata) continue;
      const m = uraiProto(baris.metadata);
      const u = pesan(m, 9);
      if (!u.length) continue;
      hasil.push({
        kunci: teks(u, 11) || `${nama}:ringkasan:${baris.idx}`,
        waktu: waktuMs(pesan(m, 1)),
        model: modelAkhir,
        ...tokenAntigravity(u),
      });
    }
    return { catatan: hasil };
  } finally {
    db.close();
  }
}

const folderAntigravity = ({ rumah }) =>
  ['antigravity', 'antigravity-ide', 'antigravity-cli'].flatMap((n) =>
    ['conversations', 'implicit'].map((f) => path.join(rumah, '.gemini', n, f)),
  );

// ---------------------------------------------------------------- Umum

/**
 * Menyatukan catatan dengan kunci yang sama. Satu jawaban bisa tercatat berkali-kali: Claude
 * menulis ulang baris selama streaming, dan sesi hasil cabang menyalin riwayat sesi asalnya.
 */
export function gabungCatatan(kelompok) {
  const peta = new Map();
  for (const daftar of kelompok) {
    for (const c of daftar) {
      const lama = peta.get(c.kunci);
      if (!lama || c.keluar > lama.keluar) {
        peta.set(c.kunci, lama ? { ...c, waktu: Math.min(c.waktu, lama.waktu) } : c);
      }
    }
  }
  return [...peta.values()];
}

export function jumlahkanHarian(catatan, sekarang) {
  const awal = batasWaktu(sekarang);
  const peta = new Map();
  for (const c of catatan) {
    if (c.waktu < awal) continue;
    const tanggal = tanggalLokal(c.waktu);
    const kunci = `${tanggal}|${c.model}`;
    let h = peta.get(kunci);
    if (!h) {
      h = { tanggal, model: c.model, masuk: 0, keluar: 0, cacheTulis: 0, cacheBaca: 0 };
      peta.set(kunci, h);
    }
    for (const k of ['masuk', 'keluar', 'cacheTulis', 'cacheBaca']) h[k] += c[k];
  }
  return [...peta.values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

/** Pembaca satu sumber; berkas yang tidak berubah tidak dibaca ulang. */
function buatSumber(id, cariFolder, akhiran, kedalaman, baca) {
  const cache = new Map();

  async function sidik(berkas) {
    const s = await stat(berkas);
    const wal = akhiran.includes('.db') ? await stat(`${berkas}-wal`).catch(() => null) : null;
    return {
      ubah: Math.max(s.mtimeMs, wal?.mtimeMs ?? 0),
      tanda: `${s.mtimeMs}:${s.size}:${wal?.mtimeMs}:${wal?.size}`,
    };
  }

  return async function hitung(lingkungan, sekarang) {
    const awal = batasWaktu(sekarang);
    const folder = await cariFolder(lingkungan);
    const ada = (await Promise.all(folder.map(isiFolder))).some(Boolean);
    let takTerbaca = 0;
    const kelompok = [];
    for (const f of folder) {
      for (const berkas of await cariBerkas(f, akhiran, kedalaman)) {
        try {
          const { ubah, tanda } = await sidik(berkas);
          if (ubah < awal) continue;
          let isi = cache.get(berkas);
          if (isi?.tanda !== tanda) {
            isi = { ...(await baca(berkas)), tanda };
            cache.set(berkas, isi);
          }
          if (isi.takTerbaca) takTerbaca++;
          kelompok.push(isi.catatan);
        } catch {
          takTerbaca++;
          if (cache.has(berkas)) kelompok.push(cache.get(berkas).catatan);
        }
      }
    }
    return {
      id,
      ditemukan: ada,
      takTerbaca,
      harian: jumlahkanHarian(gabungCatatan(kelompok), sekarang),
    };
  };
}

export function buatPembaca(lingkungan = { rumah: homedir(), env: process.env }) {
  const sumber = [
    buatSumber('claude', folderClaude, ['.jsonl'], 4, bacaTranskrip),
    buatSumber('antigravity', folderAntigravity, ['.db', '.pb'], 0, bacaPercakapan),
  ];
  return async (sekarang = Date.now()) => ({
    versi: 1,
    dibuat: new Date(sekarang).toISOString(),
    sumber: await Promise.all(sumber.map((s) => s(lingkungan, sekarang))),
  });
}

/** Server hanya menjawab halaman yang diizinkan; situs lain di browser yang sama ditolak. */
export function buatServer({ baca, asal = ASAL_BAWAAN }) {
  let simpanan = null;
  let berjalan = null;

  async function hasil() {
    if (simpanan && Date.now() - simpanan.pada < UMUR_HASIL_MS) return simpanan.isi;
    berjalan ??= baca()
      .then((isi) => {
        simpanan = { isi, pada: Date.now() };
        return isi;
      })
      .finally(() => {
        berjalan = null;
      });
    return berjalan;
  }

  return createServer(async (req, res) => {
    const kirim = (kode, isi) => {
      res.writeHead(kode, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(isi));
    };
    const { host = '', origin } = req.headers;
    const port = req.socket.localPort;
    // Host diperiksa agar domain asing yang diarahkan ke 127.0.0.1 tidak bisa membaca data.
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) {
      return kirim(403, { galat: 'host ditolak' });
    }
    res.setHeader('Vary', 'Origin');
    if (origin) {
      if (!asal.includes(origin)) return kirim(403, { galat: 'asal ditolak' });
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    if (req.method !== 'GET') return kirim(405, { galat: 'hanya GET' });
    if (req.url !== '/pemakaian') return kirim(404, { galat: 'tidak ada' });
    try {
      kirim(200, await hasil());
    } catch (galat) {
      console.error('Gagal membaca pemakaian:', galat);
      kirim(500, { galat: 'gagal membaca' });
    }
  });
}

async function utama(argumen) {
  const opsi = (nama) => {
    const a = argumen.find((x) => x.startsWith(`--${nama}=`));
    return a?.slice(nama.length + 3);
  };
  const [mayor, minor] = process.versions.node.split('.').map(Number);
  if (mayor < 22 || (mayor === 22 && minor < 13)) {
    console.error(`Butuh Node.js 22.13 atau lebih baru (terpasang ${process.versions.node}).`);
    process.exitCode = 1;
    return;
  }
  const baca = buatPembaca({ rumah: opsi('rumah') ?? homedir(), env: process.env });
  if (argumen.includes('--sekali')) {
    console.log(JSON.stringify(await baca(), null, 2));
    return;
  }
  const port = Number(opsi('port') ?? PORT_BAWAAN);
  const tambahan = opsi('asal')?.split(',') ?? [];
  const server = buatServer({ baca, asal: [...ASAL_BAWAAN, ...tambahan] });
  server.on('error', (galat) => {
    console.error(
      galat.code === 'EADDRINUSE'
        ? `Port ${port} sudah dipakai. Mungkin program ini sudah berjalan.`
        : galat.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Pemakaian AI siap di http://127.0.0.1:${port}/pemakaian`);
    console.log('Biarkan jendela ini terbuka. Tekan Ctrl+C untuk berhenti.');
  });
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await utama(process.argv.slice(2));
}
