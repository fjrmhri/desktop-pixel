export interface DataCuaca {
  suhu: number;
  kode: number;
  isDay: boolean;
  presipitasi: number;
  awan: number;
  anginKmh: number;
  terbit: number | null;
  terbenam: number | null;
  diambilPada: number;
  lokasiLabel: string;
}

export const WAKTU_HABIS_MS = 10_000;

export function kunciLokasi(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`;
}

export function buatUrlCuaca(lat: number, lon: number): string {
  const p = new URLSearchParams({
    latitude: lat.toFixed(2),
    longitude: lon.toFixed(2),
    current: 'temperature_2m,weather_code,is_day,precipitation,cloud_cover,wind_speed_10m',
    daily: 'sunrise,sunset',
    timezone: 'auto',
    timeformat: 'unixtime',
    forecast_days: '1',
  });
  return `https://api.open-meteo.com/v1/forecast?${p.toString().replaceAll('%2C', ',')}`;
}

interface ResponsOpenMeteo {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    is_day?: number;
    precipitation?: number;
    cloud_cover?: number;
    wind_speed_10m?: number;
  };
  daily?: { sunrise?: number[]; sunset?: number[] };
}

export function urai(json: unknown, lokasiLabel: string, sekarang: number): DataCuaca {
  const r = json as ResponsOpenMeteo;
  const c = r.current;
  if (!c || typeof c.temperature_2m !== 'number' || typeof c.weather_code !== 'number') {
    throw new Error('Respons cuaca tidak valid');
  }
  const terbit = r.daily?.sunrise?.[0];
  const terbenam = r.daily?.sunset?.[0];
  return {
    suhu: c.temperature_2m,
    kode: c.weather_code,
    isDay: c.is_day === 1,
    presipitasi: c.precipitation ?? 0,
    awan: c.cloud_cover ?? 0,
    anginKmh: c.wind_speed_10m ?? 0,
    terbit: typeof terbit === 'number' ? terbit * 1000 : null,
    terbenam: typeof terbenam === 'number' ? terbenam * 1000 : null,
    diambilPada: sekarang,
    lokasiLabel,
  };
}

export async function ambilCuaca(lat: number, lon: number, label: string): Promise<DataCuaca> {
  const kontrol = new AbortController();
  const timer = setTimeout(() => kontrol.abort(), WAKTU_HABIS_MS);
  try {
    const res = await fetch(buatUrlCuaca(lat, lon), { signal: kontrol.signal });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    return urai(await res.json(), label, Date.now());
  } finally {
    clearTimeout(timer);
  }
}

export interface HasilKota {
  nama: string;
  provinsi: string;
  negara: string;
  lat: number;
  lon: number;
}

export async function cariKota(kata: string): Promise<HasilKota[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(kata)}&count=5&language=id&format=json`;
  const kontrol = new AbortController();
  const timer = setTimeout(() => kontrol.abort(), WAKTU_HABIS_MS);
  try {
    const res = await fetch(url, { signal: kontrol.signal });
    if (!res.ok) throw new Error(`Geocoding ${res.status}`);
    const json = (await res.json()) as {
      results?: {
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
      }[];
    };
    return (json.results ?? []).map((h) => ({
      nama: h.name,
      provinsi: h.admin1 ?? '',
      negara: h.country ?? '',
      lat: h.latitude,
      lon: h.longitude,
    }));
  } finally {
    clearTimeout(timer);
  }
}
