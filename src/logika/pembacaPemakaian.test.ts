import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error skrip JavaScript tanpa deklarasi tipe
import { buatPembaca, buatServer } from '../../skrip/pemakaian-ai.mjs';

const SEKARANG = new Date(2026, 11, 29, 12).getTime();
let rumah: string;

beforeEach(() => {
  rumah = mkdtempSync(path.join(tmpdir(), 'dp-token-'));
});
afterEach(() => rmSync(rumah, { recursive: true, force: true }));

const baca = () => buatPembaca({ rumah, env: {} })(SEKARANG);

function varint(n: number): number[] {
  const b: number[] = [];
  while (n > 127) {
    b.push((n % 128) + 128);
    n = Math.floor(n / 128);
  }
  return [...b, n];
}
const proto = (...isi: [number, number | string | Uint8Array][]) =>
  Uint8Array.from(
    isi.flatMap(([nomor, v]) => {
      if (typeof v === 'number') return [...varint(nomor * 8), ...varint(v)];
      const b = typeof v === 'string' ? new TextEncoder().encode(v) : v;
      return [...varint(nomor * 8 + 2), ...varint(b.length), ...b];
    }),
  );

function claude(id: string, keluar: number, tambahan = {}) {
  return JSON.stringify({
    type: 'assistant',
    timestamp: new Date(SEKARANG).toISOString(),
    requestId: 'req',
    message: {
      id,
      model: 'claude-opus-5-6',
      content: [{ type: 'text', text: 'RAHASIA\u2028' }],
      usage: {
        input_tokens: 10,
        output_tokens: keluar,
        cache_creation_input_tokens: 5,
        cache_read_input_tokens: 100,
      },
    },
    ...tambahan,
  });
}

function tulisClaude(nama: string, baris: string[]) {
  const berkas = path.join(rumah, '.claude', 'projects', nama);
  mkdirSync(path.dirname(berkas), { recursive: true });
  writeFileSync(berkas, baris.join('\n'));
}

function tulisAntigravity(nama: string, baris: { data: Uint8Array; langkah?: Uint8Array }[]) {
  const folder = path.join(rumah, '.gemini', 'antigravity', 'conversations');
  mkdirSync(folder, { recursive: true });
  const db = new DatabaseSync(path.join(folder, nama));
  db.exec('CREATE TABLE gen_metadata (idx integer PRIMARY KEY, data blob)');
  db.exec('CREATE TABLE steps (idx integer PRIMARY KEY, step_type integer, metadata blob)');
  baris.forEach((b, i) => {
    db.prepare('INSERT INTO gen_metadata VALUES (?, ?)').run(i, b.data);
    if (b.langkah) db.prepare('INSERT INTO steps VALUES (?, 1, ?)').run(300, b.langkah);
  });
  db.close();
}

describe('pembaca pemakaian', () => {
  it('tanpa data: sumber dilaporkan tidak ditemukan', async () => {
    const { sumber } = await baca();
    expect(sumber).toEqual([
      { id: 'claude', ditemukan: false, takTerbaca: 0, harian: [] },
      { id: 'antigravity', ditemukan: false, takTerbaca: 0, harian: [] },
    ]);
  });

  it('Claude: streaming dan sesi cabang dihitung sekali, subagen ikut, isi tidak bocor', async () => {
    tulisClaude('proyek/a.jsonl', [
      claude('m1', 1),
      claude('m1', 40),
      'baris rusak "usage"',
      claude('lama', 9, { timestamp: '2026-01-01T00:00:00Z' }),
      claude('x', 9, { type: 'user' }),
    ]);
    tulisClaude('proyek/cabang.jsonl', [claude('m1', 40)]);
    tulisClaude('proyek/a/subagents/b.jsonl', [claude('m2', 2)]);
    const hasil = await baca();
    expect(hasil.sumber[0].harian).toEqual([
      {
        tanggal: '2026-12-29',
        model: 'claude-opus-5-6',
        masuk: 20,
        keluar: 42,
        cacheTulis: 10,
        cacheBaca: 200,
      },
    ]);
    expect(JSON.stringify(hasil)).not.toMatch(/RAHASIA|proyek/);
  });

  it('Antigravity: waktu dari catatan atau langkah, respons kembar dihitung sekali', async () => {
    const pakai = (id: string) => proto([2, 1000], [3, 200], [5, 70_000], [11, id]);
    const detik = Math.floor(SEKARANG / 1000);
    const waktu = proto([4, proto([1, detik])]);
    const a = proto([1, proto([4, pakai('r1')], [9, waktu], [21, 'Gemini Neon'])]);
    const b = proto([1, proto([4, pakai('r2')], [21, 'Gemini Neon'])], [2, proto32(300)]);
    tulisAntigravity('a.db', [{ data: a }, { data: b, langkah: proto([1, proto([1, detik])]) }]);
    tulisAntigravity('b.db', [{ data: a }]);
    writeFileSync(path.join(rumah, '.gemini/antigravity/conversations/lama.pb'), 'x');
    const { sumber } = await baca();
    expect(sumber[1]).toEqual({
      id: 'antigravity',
      ditemukan: true,
      takTerbaca: 1,
      harian: [
        {
          tanggal: '2026-12-29',
          model: 'Gemini Neon',
          masuk: 2000,
          keluar: 400,
          cacheTulis: 0,
          cacheBaca: 140_000,
        },
      ],
    });
  });
});

const proto32 = (n: number) => Uint8Array.from(varint(n));

describe('server lokal', () => {
  let server: Server;
  let port: number;

  beforeEach(async () => {
    server = buatServer({ baca: async () => ({ versi: 1 }), asal: ['https://boleh.test'] });
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
    port = (server.address() as AddressInfo).port;
  });
  afterEach(() => server.close());

  const minta = (headers: Record<string, string>, method = 'GET', jalur = '/pemakaian') =>
    new Promise<{ kode?: number; cors?: string; isi: string }>((ok, gagal) => {
      const r = request({ port, host: '127.0.0.1', path: jalur, method, headers }, (res) => {
        let isi = '';
        res.on('data', (d) => (isi += d));
        res.on('end', () =>
          ok({ kode: res.statusCode, cors: res.headers['access-control-allow-origin'], isi }),
        );
      });
      r.on('error', gagal);
      r.end();
    });

  it('menjawab halaman yang diizinkan', async () => {
    expect(await minta({ Origin: 'https://boleh.test' })).toEqual({
      kode: 200,
      cors: 'https://boleh.test',
      isi: '{"versi":1}',
    });
  });

  it('menolak situs lain, host palsu, metode lain, dan jalur lain', async () => {
    const asing = await minta({ Origin: 'https://jahat.test' });
    expect([asing.kode, asing.cors]).toEqual([403, undefined]);
    expect((await minta({ Host: `jahat.test:${port}` })).kode).toBe(403);
    expect((await minta({}, 'POST')).kode).toBe(405);
    expect((await minta({}, 'GET', '/')).kode).toBe(404);
  });
});
