import { describe, expect, it } from 'vitest';
import { agendaPada, gridBulan, petaWarnaAgenda, urutkanAgenda, type ItemAgenda } from './kalender';
import { selisihHari, uraiTanggal } from './tanggal';

describe('gridBulan', () => {
  it('selalu 42 sel, Senin pertama, berurutan', () => {
    for (const [t, b] of [
      [2026, 1],
      [2026, 10],
      [2027, 11],
    ]) {
      const g = gridBulan(t, b);
      expect(g).toHaveLength(42);
      expect(uraiTanggal(g[0].tanggal).getDay()).toBe(1);
      for (let i = 1; i < 42; i++) expect(selisihHari(g[i - 1].tanggal, g[i].tanggal)).toBe(1);
    }
  });

  it('Feb 2026 mulai 26 Jan; Nov 2026 mulai 26 Okt; Des 2027 mulai 29 Nov', () => {
    expect(gridBulan(2026, 1)[0]).toMatchObject({ tanggal: '2026-01-26', bulanIni: false });
    expect(gridBulan(2026, 10)[0].tanggal).toBe('2026-10-26');
    expect(gridBulan(2027, 11)[0].tanggal).toBe('2027-11-29');
  });

  it('Feb 2026 punya 28 hari bulan ini; Nov 2026 punya 30', () => {
    expect(gridBulan(2026, 1).filter((s) => s.bulanIni)).toHaveLength(28);
    expect(gridBulan(2026, 10).filter((s) => s.bulanIni)).toHaveLength(30);
    expect(gridBulan(2026, 1).find((s) => s.tanggal === '2026-02-01')?.bulanIni).toBe(true);
  });
});

const a = (
  id: string,
  tanggal: string,
  jam: string | null,
  warna: ItemAgenda['warna'],
): ItemAgenda => ({
  id,
  tanggal,
  jam,
  judul: id,
  warna,
});

describe('agenda', () => {
  it('berjam naik dulu, lalu tanpa jam', () => {
    const urut = urutkanAgenda([
      a('x', 'd', null, 'biru'),
      a('b', 'd', '13:30', 'merah'),
      a('c', 'd', '09:00', 'hijau'),
    ]);
    expect(urut.map((i) => i.id)).toEqual(['c', 'b', 'x']);
  });

  it('agendaPada memfilter tanggal', () => {
    const daftar = [a('1', '2026-11-29', '10:00', 'biru'), a('2', '2026-11-30', null, 'merah')];
    expect(agendaPada(daftar, '2026-11-29').map((i) => i.id)).toEqual(['1']);
  });

  it('titik memakai warna agenda pertama', () => {
    const peta = petaWarnaAgenda([a('1', 'd', null, 'kuning'), a('2', 'd', '08:00', 'hijau')]);
    expect(peta.get('d')).toBe('hijau');
  });
});
