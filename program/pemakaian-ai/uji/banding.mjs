/**
 * Membandingkan hasil program Rust dengan `skrip/pemakaian-ai.mjs` pada data tiruan acak.
 * Pakai: node uji/banding.mjs <program> [jumlah putaran]
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { isDeepStrictEqual } from 'node:util';

const program = path.resolve(process.argv[2]);
const putaran = Number(process.argv[3] ?? 10);
const skrip = path.join(import.meta.dirname, '../../../skrip/pemakaian-ai.mjs');
const HARI = 86_400_000;

let benih = 1;
const acak = (n) => {
  benih = (benih * 48271) % 2147483647;
  return benih % n;
};
const pilih = (daftar) => daftar[acak(daftar.length)];

function varint(n) {
  const b = [];
  while (n > 127) {
    b.push((n % 128) + 128);
    n = Math.floor(n / 128);
  }
  return [...b, n];
}
const proto = (...isi) =>
  Uint8Array.from(
    isi.flatMap(([nomor, v]) => {
      if (typeof v === 'number') return [...varint(nomor * 8), ...varint(v)];
      const b = typeof v === 'string' ? new TextEncoder().encode(v) : v;
      return [...varint(nomor * 8 + 2), ...varint(b.length), ...b];
    }),
  );

function tulis(berkas, isi) {
  mkdirSync(path.dirname(berkas), { recursive: true });
  writeFileSync(berkas, isi);
}

function barisClaude() {
  const baris = {
    type: pilih(['assistant', 'assistant', 'assistant', 'user']),
    timestamp: new Date(Date.now() - acak(40 * 24 * 60) * 60_000).toISOString(),
    requestId: pilih(['r1', 'r2', undefined, null]),
    message: {
      id: pilih([`m${acak(60)}`, `m${acak(60)}`, `m${acak(60)}`, '', undefined]),
      model: pilih(['claude-opus-5-6', 'claude-haiku-5-5', '<synthetic>', undefined]),
      content: [{ type: 'text', text: pilih(['halo "usage" \u2028 😀', 'a\\b\n\t', '\ud83d']) }],
      usage: pilih([
        undefined,
        null,
        {},
        ...Array.from({ length: 6 }, () => ({
          input_tokens: pilih([acak(5000), null, 'x', -3]),
          output_tokens: acak(9000),
          cache_creation_input_tokens: acak(90_000),
          cache_read_input_tokens: pilih([acak(9_000_000), undefined]),
          cache_creation: { ephemeral_5m_input_tokens: 1 },
        })),
      ]),
    },
  };
  return pilih([0, 0, 0, 0, 0, 1]) ? '{"usage" rusak' : JSON.stringify(baris);
}

function buatClaude(folder) {
  for (let i = 0; i < 6; i++) {
    const dalam = pilih(['', 'sub', 'a/b/c', 'a/b/c/d/e']);
    const berkas = path.join(folder, `proyek${acak(3)}`, dalam, `${i}.jsonl`);
    const baris = Array.from({ length: acak(80) }, barisClaude);
    tulis(berkas, baris.join(pilih(['\n', '\r\n'])));
    if (!acak(6)) utimesSync(berkas, new Date(), new Date(Date.now() - 45 * HARI));
  }
}

function buatAntigravity(folder) {
  mkdirSync(folder, { recursive: true });
  for (let i = 0; i < 4; i++) {
    const db = new DatabaseSync(path.join(folder, `${i}.db`));
    if (acak(2)) db.exec('PRAGMA journal_mode = WAL');
    db.exec('CREATE TABLE gen_metadata (idx integer PRIMARY KEY, data blob, size integer)');
    db.exec('CREATE TABLE steps (idx integer PRIMARY KEY, step_type integer, metadata blob)');
    for (let n = 0; n < acak(50); n++) {
      const detik = Math.floor(Date.now() / 1000) - acak(40 * 86_400);
      const pakai = [
        [2, acak(50_000)],
        [3, acak(9000)],
        ...pilih([[], [[4, acak(3000)]]]),
        ...pilih([[], [[5, acak(3_000_000_000)]]]),
        ...pilih([[], [[11, `resp${acak(80)}`]]]),
      ];
      const model = pilih([[], [[21, 'Gemini Neon 🚀']], [[19, 'model-x']], [[21, '']]]);
      const waktu = pilih([[], [[9, proto([4, proto([1, detik], [2, 5])])]]]);
      const langkah = pilih([[], [[2, 1000 + n]], [[2, Uint8Array.from(varint(1000 + n))]]]);
      const data = proto(
        [1, proto([4, proto(...pilih([pakai, pakai, []]))], ...model, ...waktu)],
        ...langkah,
      );
      db.prepare('INSERT INTO gen_metadata VALUES (?, ?, ?)').run(n, data, data.length);
      const meta = proto([1, proto([1, detik])], ...pilih([[], [[9, proto(...pakai)]]]));
      db.prepare('INSERT INTO steps VALUES (?, ?, ?)').run(
        1000 + n,
        pilih([1, 23]),
        pilih([meta, meta, null]),
      );
    }
    if (!acak(8))
      db.prepare('INSERT INTO gen_metadata VALUES (999, ?, 3)').run(new Uint8Array([255, 255, 7]));
    db.close();
  }
  if (acak(2)) tulis(path.join(folder, 'lama.pb'), 'x');
  if (!acak(3)) tulis(path.join(folder, 'rusak.db'), 'bukan basis data');
}

let jumlahBaris = 0;
for (let p = 1; p <= putaran; p++) {
  const rumah = mkdtempSync(path.join(tmpdir(), 'dp-banding-'));
  try {
    const env = {
      ...process.env,
      TZ: process.env.TZ ?? pilih(['Asia/Jakarta', 'UTC', 'America/New_York']),
      APPDATA: path.join(rumah, 'roaming'),
      LOCALAPPDATA: path.join(rumah, 'lokal'),
      CLAUDE_CONFIG_DIR: '',
    };
    if (process.platform === 'win32') delete env.TZ;
    buatClaude(path.join(rumah, '.claude/projects'));
    const sesi = 'local-agent-mode-sessions/a/b/.claude/projects';
    buatClaude(path.join(env.APPDATA, 'Claude', sesi));
    buatClaude(path.join(env.LOCALAPPDATA, 'Packages/Claude_x/LocalCache/Roaming/Claude', sesi));
    buatAntigravity(path.join(rumah, '.gemini/antigravity/conversations'));
    buatAntigravity(path.join(rumah, '.gemini/antigravity-ide/implicit'));

    const [node, rust] = [
      [process.execPath, [skrip]],
      [program, []],
    ].map(([perintah, awal]) => {
      const keluaran = execFileSync(perintah, [...awal, '--sekali', `--rumah=${rumah}`], { env });
      return JSON.parse(keluaran).sumber;
    });
    if (!isDeepStrictEqual(node, rust)) {
      const baris = (hasil) =>
        hasil.flatMap(({ harian, ...s }) => [s, ...harian].map((h) => JSON.stringify(h)));
      const [a, b] = [baris(node), baris(rust)];
      console.error(`Putaran ${p} berbeda.`);
      console.error(
        'Hanya di Node.js:',
        a.filter((x) => !b.includes(x)),
      );
      console.error(
        'Hanya di Rust:',
        b.filter((x) => !a.includes(x)),
      );
      process.exit(1);
    }
    jumlahBaris += node.reduce((n, s) => n + s.harian.length, 0);
  } finally {
    rmSync(rumah, { recursive: true, force: true });
  }
}
if (!jumlahBaris) throw new Error('Data uji kosong.');
console.log(`${putaran} putaran sama persis (${jumlahBaris} baris harian).`);
