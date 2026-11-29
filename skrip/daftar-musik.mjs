import {
  existsSync,
  mkdirSync,
  openSync,
  readSync,
  closeSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = path.join(akar, 'public', 'musik');
const keluaran = path.join(folder, 'daftar-musik.json');
const GENRE = ['chill', 'jazzy', 'sleepy'];

function syncsafe(b, i) {
  return (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3];
}

function dekode(data) {
  const enc = data[0];
  const isi = data.subarray(1);
  let teks;
  if (enc === 0) teks = isi.toString('latin1');
  else if (enc === 3) teks = isi.toString('utf8');
  else if (enc === 1) {
    const le = isi[0] === 0xff && isi[1] === 0xfe;
    const tanpaBom = isi[0] === 0xff || isi[0] === 0xfe ? isi.subarray(2) : isi;
    teks = le ? tanpaBom.toString('utf16le') : Buffer.from(tanpaBom).swap16().toString('utf16le');
  } else {
    teks = Buffer.from(isi.length % 2 ? isi.subarray(0, -1) : isi)
      .swap16()
      .toString('utf16le');
  }
  return teks.replace(/\0/g, '').trim();
}

function bacaTag(berkas) {
  const fd = openSync(berkas, 'r');
  try {
    const kepala = Buffer.alloc(10);
    readSync(fd, kepala, 0, 10, 0);
    if (kepala.toString('latin1', 0, 3) !== 'ID3') return {};
    const versi = kepala[3];
    const ukuran = syncsafe(kepala, 6);
    const tag = Buffer.alloc(ukuran);
    readSync(fd, tag, 0, ukuran, 10);
    let i = 0;
    if (kepala[5] & 0x40) i += versi === 4 ? syncsafe(tag, 0) : tag.readUInt32BE(0) + 4;
    const hasil = {};
    while (i + 10 <= tag.length) {
      const id = tag.toString('latin1', i, i + 4);
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const panjang = versi === 4 ? syncsafe(tag, i + 4) : tag.readUInt32BE(i + 4);
      const data = tag.subarray(i + 10, i + 10 + panjang);
      if (id === 'TIT2') hasil.judul = dekode(data);
      if (id === 'TPE1') hasil.artis = dekode(data);
      i += 10 + panjang;
    }
    return hasil;
  } finally {
    closeSync(fd);
  }
}

function nomor(nama) {
  const m = nama.match(/(\d+)\.mp3$/i);
  return m ? Number(m[1]) : 0;
}

mkdirSync(folder, { recursive: true });

const daftar = {};
for (const genre of GENRE) {
  const dir = path.join(folder, genre);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    daftar[genre] = [];
    continue;
  }
  daftar[genre] = readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.mp3'))
    .sort((a, b) => nomor(a) - nomor(b) || a.localeCompare(b))
    .map((f) => {
      const tag = bacaTag(path.join(dir, f));
      return {
        id: `${genre}/${f}`,
        src: `/musik/${genre}/${encodeURIComponent(f)}`,
        judul: tag.judul ?? '',
        artis: tag.artis ?? '',
        nomor: nomor(f),
      };
    });
}

writeFileSync(keluaran, JSON.stringify(daftar) + '\n');
const total = Object.values(daftar).reduce((n, l) => n + l.length, 0);
console.log(
  `Daftar musik: ${total} lagu (${GENRE.map((g) => `${g} ${daftar[g].length}`).join(', ')}).`,
);
