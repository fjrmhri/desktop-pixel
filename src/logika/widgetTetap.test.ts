import { describe, expect, it } from 'vitest';
import type { ItemAgenda } from './kalender';
import { bertumpuk } from './susunPanel';
import { hitungArea, hitungTataLetakDefault, type PosisiDok } from './tataLetak';
import {
  letakTetap,
  ringkasAgenda,
  tumpukanToken,
  waktuData,
  widgetTertutup,
  type IdTetap,
} from './widgetTetap';

const SEMUA: IdTetap[] = ['kontribusi', 'token', 'hariIni', 'komputer'];

const area = (lebar: number, tinggi: number, dok: PosisiDok = 'kanan') =>
  hitungArea({ lebar, tinggi }, { height: tinggi, availHeight: tinggi - 48 }, dok, 'otomatis');

describe('letak widget tetap', () => {
  it.each([
    [1280, 800, 'kanan'],
    [1280, 800, 'atas'],
    [1280, 800, 'bawah'],
    [1366, 768, 'kanan'],
    [1920, 1080, 'kanan'],
  ] as const)('%ix%i dok %s: semua tampil tanpa bertumpuk', (lebar, tinggi, dok) => {
    const a = area(lebar, tinggi, dok);
    const letak = letakTetap(a);
    const { widget } = hitungTataLetakDefault(a.lebar, a.tinggi, [], a.dok);
    expect(letak.pekan).toBe(53);
    expect([...widgetTertutup(letak, SEMUA, widget, a)]).toEqual([]);
    for (const k of Object.values(letak.kotak)) {
      expect(k.x).toBeGreaterThanOrEqual(32);
      expect(k.x + k.lebar).toBeLessThanOrEqual(a.lebar);
      expect(k.y + k.tinggi).toBeLessThanOrEqual(a.tinggi - a.dok);
    }
  });

  it('layar 900 piksel: pekan dikurangi agar tidak menabrak token', () => {
    const { pekan, kotak } = letakTetap(area(900, 700));
    expect(pekan).toBeLessThan(53);
    expect(bertumpuk(kotak.kontribusi, kotak.token)).toBe(false);
  });

  it('hanya widget di bawah panel terbuka yang memudar', () => {
    const a = area(1280, 800);
    const { widget } = hitungTataLetakDefault(a.lebar, a.tinggi, [], a.dok);
    widget.pomodoro.terlihat = true;
    expect([...widgetTertutup(letakTetap(a), SEMUA, widget, a)]).toEqual(['hariIni']);
  });
});

describe('ringkasan agenda', () => {
  const agenda = (tanggal: string, jam: string | null, judul: string): ItemAgenda => ({
    id: judul,
    tanggal,
    jam,
    judul,
    warna: 'biru',
  });
  const pada = (jam: number, menit: number) => new Date(2027, 0, 1, jam, menit);
  const daftar = [
    agenda('2027-01-01', '19:30', 'Kelas daring'),
    agenda('2027-01-01', '09:00', 'Rapat tim'),
    agenda('2027-01-02', '08:00', 'Lari'),
  ];

  it('memilih agenda berjam terdekat', () => {
    expect(ringkasAgenda(daftar, pada(9, 0))).toMatchObject({
      isi: 'Rapat tim',
      keterangan: 'Sekarang',
    });
    expect(ringkasAgenda(daftar, pada(9, 1))).toMatchObject({
      judul: 'Agenda berikutnya',
      jam: '19:30',
      keterangan: '10 jam 29 menit lagi',
    });
    expect(ringkasAgenda(daftar, pada(18, 30)).keterangan).toBe('1 jam lagi');
  });

  it('setelah agenda habis menampilkan hari berikutnya', () => {
    expect(ringkasAgenda(daftar, pada(20, 0))).toMatchObject({
      jam: null,
      isi: 'Tidak ada agenda lagi',
      keterangan: 'Besok: Lari, 08:00',
    });
    expect(ringkasAgenda([agenda('2027-02-03', null, 'Ujian')], pada(8, 0))).toMatchObject({
      isi: 'Tidak ada agenda',
      keterangan: '3 Feb: Ujian',
    });
    expect(ringkasAgenda([], pada(8, 0)).keterangan).toBe('Klik untuk menambah agenda');
  });

  it('agenda seharian tampil bila tidak ada agenda berjam', () => {
    expect(ringkasAgenda([agenda('2027-01-01', null, 'Libur')], pada(8, 0))).toMatchObject({
      isi: 'Libur',
      keterangan: 'Seharian',
    });
  });
});

describe('grafik token', () => {
  const hari = (claude: number, antigravity: number) => ({
    tanggal: '2027-01-01',
    nilai: { claude, antigravity },
  });

  it('hari tertinggi penuh, hari kosong nol, dan pemakaian kecil tetap terlihat', () => {
    expect(tumpukanToken([hari(500, 200), hari(0, 0), hari(1, 0)], 7)).toEqual([
      { claude: 5, antigravity: 2 },
      { claude: 0, antigravity: 0 },
      { claude: 1, antigravity: 0 },
    ]);
  });
});

it('waktu data memakai tanggal bila bukan dari hari ini', () => {
  const sekarang = new Date(2027, 0, 1, 19, 0);
  expect(waktuData(new Date(2027, 0, 1, 8, 5).getTime(), sekarang)).toBe('08.05');
  expect(waktuData(new Date(2026, 11, 31, 23, 0).getTime(), sekarang)).toBe('31 Des');
});
