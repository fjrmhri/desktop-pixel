import { describe, expect, it } from 'vitest';
import {
  alihModeUji,
  BATAS_TERLAMBAT_MS,
  DURASI_UJI_MS,
  durasiMs,
  formatSisa,
  gantiMode,
  jeda,
  jumlahSesi,
  judulDokumen,
  mulai,
  periksaSelesai,
  sisaSekarang,
  stateAwal,
  terapkanDurasi,
  ulang,
  type KonfigPomodoro,
  type StatePomodoro,
} from './pomodoro';

const konfig: KonfigPomodoro = {
  durasi: { fokus: 25, istirahat: 5, panjang: 15 },
  intervalPanjang: 4,
  mulaiOtomatis: false,
};
const t0 = new Date(2026, 10, 29, 9, 0, 0).getTime();
const awal = () => stateAwal(konfig, t0);

describe('dasar timer', () => {
  it('state awal fokus 25 menit', () => {
    const s = awal();
    expect(s).toMatchObject({
      mode: 'fokus',
      berjalan: false,
      sisaMs: 25 * 60_000,
      selesaiPada: null,
    });
    expect(s.sesiHariIni).toEqual({ tanggal: '2026-11-29', jumlah: 0 });
  });

  it('mulai menetapkan selesaiPada dan sisa dihitung dari timestamp', () => {
    const s = mulai(awal(), t0, konfig);
    expect(s.berjalan).toBe(true);
    expect(s.selesaiPada).toBe(t0 + 25 * 60_000);
    expect(sisaSekarang(s, t0 + 60_000)).toBe(24 * 60_000);
  });

  it('jeda menyimpan sisa dan melanjutkan dari sisa', () => {
    const jalan = mulai(awal(), t0, konfig);
    const berhenti = jeda(jalan, t0 + 5 * 60_000);
    expect(berhenti).toMatchObject({ berjalan: false, selesaiPada: null, sisaMs: 20 * 60_000 });
    const lanjut = mulai(berhenti, t0 + 10 * 60_000, konfig);
    expect(lanjut.selesaiPada).toBe(t0 + 10 * 60_000 + 20 * 60_000);
  });

  it('ulang mengembalikan durasi penuh mode saat ini', () => {
    const s = ulang(jeda(mulai(awal(), t0, konfig), t0 + 1000), konfig);
    expect(s).toMatchObject({ berjalan: false, sisaMs: 25 * 60_000, selesaiPada: null });
    const istirahat = ulang(gantiMode(awal(), 'istirahat', konfig), konfig);
    expect(istirahat.sisaMs).toBe(5 * 60_000);
  });

  it('ganti mode dan mode uji ditolak saat berjalan', () => {
    const jalan = mulai(awal(), t0, konfig);
    expect(gantiMode(jalan, 'panjang', konfig)).toBe(jalan);
    expect(alihModeUji(jalan, konfig)).toBe(jalan);
    expect(terapkanDurasi(jalan, konfig)).toBe(jalan);
  });

  it('ganti mode saat berhenti mengatur sisa', () => {
    expect(gantiMode(awal(), 'panjang', konfig)).toMatchObject({
      mode: 'panjang',
      sisaMs: 15 * 60_000,
    });
  });
});

describe('mode uji', () => {
  it('semua durasi 10 detik dan toggle mengatur ulang sisa', () => {
    const s = alihModeUji(awal(), konfig);
    expect(s).toMatchObject({ modeUji: true, sisaMs: DURASI_UJI_MS });
    expect(gantiMode(s, 'panjang', konfig).sisaMs).toBe(DURASI_UJI_MS);
    expect(durasiMs('istirahat', konfig, true)).toBe(10_000);
    expect(alihModeUji(s, konfig)).toMatchObject({ modeUji: false, sisaMs: 25 * 60_000 });
  });

  it('terapkanDurasi mengikuti pengaturan baru saat berhenti', () => {
    const baru = { ...konfig, durasi: { ...konfig.durasi, fokus: 30 } };
    expect(terapkanDurasi(awal(), baru).sisaMs).toBe(30 * 60_000);
  });
});

describe('penyelesaian', () => {
  function selesaikan(s: StatePomodoro, kapan: number, k = konfig) {
    return periksaSelesai(mulai(s, kapan - durasiMs(s.mode, k, s.modeUji), k), kapan, k);
  }

  it('belum selesai sebelum waktunya', () => {
    const s = mulai(awal(), t0, konfig);
    const r = periksaSelesai(s, t0 + 1000, konfig);
    expect(r.peristiwa).toBeNull();
    expect(r.state).toBe(s);
  });

  it('fokus selesai -> sesi +1 -> istirahat, tidak mulai otomatis', () => {
    const { state, peristiwa } = selesaikan(awal(), t0 + 25 * 60_000);
    expect(peristiwa).toMatchObject({ dari: 'fokus', ke: 'istirahat', terlambatMs: 0 });
    expect(state).toMatchObject({
      mode: 'istirahat',
      berjalan: false,
      sisaMs: 5 * 60_000,
      selesaiPada: null,
    });
    expect(jumlahSesi(state, '2026-11-29')).toBe(1);
  });

  it('sesi ke-4 menghasilkan istirahat panjang (interval 4)', () => {
    let s = awal();
    const hasil: string[] = [];
    let kini = t0;
    for (let i = 0; i < 4; i++) {
      kini += 25 * 60_000;
      const r = selesaikan({ ...s, mode: 'fokus' }, kini);
      hasil.push(r.state.mode);
      s = r.state;
    }
    expect(hasil).toEqual(['istirahat', 'istirahat', 'istirahat', 'panjang']);
  });

  it('interval panjang mengikuti konfigurasi', () => {
    const k2 = { ...konfig, intervalPanjang: 2 };
    const s1 = selesaikan(stateAwal(k2, t0), t0 + 1500_000, k2).state;
    const s2 = selesaikan({ ...s1, mode: 'fokus' }, t0 + 3000_000, k2).state;
    expect(s1.mode).toBe('istirahat');
    expect(s2.mode).toBe('panjang');
  });

  it('istirahat selesai -> fokus', () => {
    const s = gantiMode(awal(), 'istirahat', konfig);
    const { state, peristiwa } = selesaikan(s, t0 + 5 * 60_000);
    expect(peristiwa).toMatchObject({ dari: 'istirahat', ke: 'fokus' });
    expect(state).toMatchObject({ mode: 'fokus', berjalan: false, sisaMs: 25 * 60_000 });
    expect(jumlahSesi(state, '2026-11-29')).toBe(0);
  });

  it('mulai otomatis langsung menjalankan sesi berikutnya', () => {
    const k = { ...konfig, mulaiOtomatis: true };
    const kini = t0 + 25 * 60_000;
    const { state } = selesaikan(awal(), kini, k);
    expect(state).toMatchObject({
      berjalan: true,
      mode: 'istirahat',
      selesaiPada: kini + 5 * 60_000,
    });
  });

  it('sesi hari ini direset otomatis saat tanggal berganti', () => {
    const kemarin = new Date(2026, 10, 28, 23, 50).getTime();
    const s0 = { ...stateAwal(konfig, kemarin), sesiHariIni: { tanggal: '2026-11-28', jumlah: 3 } };
    const hariBaru = new Date(2026, 10, 29, 0, 20).getTime();
    const jalan = mulai(s0, hariBaru - 25 * 60_000, konfig);
    const { state } = periksaSelesai(jalan, hariBaru, konfig);
    expect(state.sesiHariIni).toEqual({ tanggal: '2026-11-29', jumlah: 1 });
    expect(jumlahSesi(s0, '2026-11-29')).toBe(0);
  });

  it('penyelesaian saat muat terlambat: peristiwa membawa keterlambatan', () => {
    const jalan = mulai(awal(), t0, konfig);
    const muat = t0 + 25 * 60_000 + 5 * 60_000;
    const { state, peristiwa } = periksaSelesai(jalan, muat, konfig);
    expect(peristiwa?.terlambatMs).toBe(5 * 60_000);
    expect(peristiwa!.terlambatMs).toBeGreaterThan(BATAS_TERLAMBAT_MS);
    expect(state.berjalan).toBe(false);
    const lagi = periksaSelesai(state, muat + 1000, konfig);
    expect(lagi.peristiwa).toBeNull();
  });
});

describe('judul dokumen dan format', () => {
  it('judul saat berjalan dan berhenti', () => {
    const s = mulai(awal(), t0, konfig);
    expect(judulDokumen(s, t0 + 61_000)).toBe('▶ 23:59 · Fokus — Desktop Pixel');
    expect(judulDokumen(awal(), t0)).toBe('Desktop Pixel');
    const panjang = mulai(gantiMode(awal(), 'panjang', konfig), t0, konfig);
    expect(judulDokumen(panjang, t0)).toBe('▶ 15:00 · Istirahat panjang — Desktop Pixel');
  });
  it('formatSisa membulatkan ke atas', () => {
    expect(formatSisa(25 * 60_000)).toBe('25:00');
    expect(formatSisa(9_100)).toBe('00:10');
    expect(formatSisa(0)).toBe('00:00');
  });
});
