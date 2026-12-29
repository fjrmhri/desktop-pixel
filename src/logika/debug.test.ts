import { describe, expect, it } from 'vitest';
import { bacaDebug } from './debug';

describe('bacaDebug', () => {
  it('tanpa debug=1 semua diabaikan', () => {
    const d = bacaDebug('?fase=malam&cuaca=hujan');
    expect(d.aktif).toBe(false);
    expect(d.fase).toBeNull();
    expect(d.cuaca).toBeNull();
  });

  it('membaca semua parameter', () => {
    const d = bacaDebug(
      '?debug=1&fase=malam&cuaca=hujan&intensitas=lebat&pose=istirahat&widget=0&seed=3&beku=1&latar=kyoto',
    );
    expect(d).toEqual({
      aktif: true,
      fase: 'malam',
      cuaca: 'hujan',
      intensitas: 'lebat',
      latar: 'kyoto',
      pose: 'istirahat',
      sembunyikanWidget: true,
      seed: 3,
      beku: true,
      ekspor: null,
    });
  });

  it('nilai tidak valid diabaikan dan intensitas default sedang', () => {
    const d = bacaDebug('?debug=1&fase=subuh&cuaca=salju&seed=abc&pose=tidur&latar=paris');
    expect(d.latar).toBeNull();
    expect(d.fase).toBeNull();
    expect(d.cuaca).toBeNull();
    expect(d.seed).toBeNull();
    expect(d.pose).toBeNull();
    expect(d.intensitas).toBe('sedang');
  });

  it('mode ekspor ruangan', () => {
    expect(bacaDebug('?debug=1&ekspor=ruangan').ekspor).toBe('ruangan');
    expect(bacaDebug('?debug=1&ekspor=lain').ekspor).toBeNull();
    expect(bacaDebug('?ekspor=ruangan').ekspor).toBeNull();
  });
});
