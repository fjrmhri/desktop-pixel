import { describe, expect, it } from 'vitest';
import { buatUrlCuaca, kunciLokasi, urai } from './openMeteo';

describe('openMeteo', () => {
  it('membangun URL dengan parameter wajib dan lat/lon 2 desimal', () => {
    const u = new URL(buatUrlCuaca(0.5167, 101.45));
    expect(u.origin + u.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(u.searchParams.get('latitude')).toBe('0.52');
    expect(u.searchParams.get('longitude')).toBe('101.45');
    expect(u.searchParams.get('current')).toBe(
      'temperature_2m,weather_code,is_day,precipitation,cloud_cover,wind_speed_10m',
    );
    expect(u.searchParams.get('daily')).toBe('sunrise,sunset');
    expect(u.searchParams.get('timeformat')).toBe('unixtime');
    expect(u.searchParams.get('forecast_days')).toBe('1');
  });

  it('kunci lokasi dibulatkan', () => {
    expect(kunciLokasi(0.5167, 101.45)).toBe('0.52,101.45');
  });

  it('mengurai respons dan mengubah unixtime ke ms', () => {
    const d = urai(
      {
        current: {
          temperature_2m: 27,
          weather_code: 63,
          is_day: 1,
          precipitation: 1,
          cloud_cover: 80,
          wind_speed_10m: 9,
        },
        daily: { sunrise: [1000], sunset: [2000] },
      },
      'Pekanbaru',
      5,
    );
    expect(d).toMatchObject({
      suhu: 27,
      kode: 63,
      isDay: true,
      anginKmh: 9,
      terbit: 1_000_000,
      terbenam: 2_000_000,
      diambilPada: 5,
      lokasiLabel: 'Pekanbaru',
    });
  });

  it('menolak respons tanpa data current', () => {
    expect(() => urai({}, 'x', 0)).toThrow();
  });
});
