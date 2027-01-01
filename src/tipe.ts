export type FaseWaktu = 'pagi' | 'siang' | 'sore' | 'malam';
export type KategoriCuaca = 'cerah' | 'berawan' | 'hujan' | 'badai';
export type Intensitas = 'ringan' | 'sedang' | 'lebat';
export type IdLatar = 'fuji' | 'kyoto' | 'amalfi' | 'venesia' | 'kamar';
/** Gambar milik pengguna, atau adegan pixel art beranimasi. */
export type JenisLatar = 'gambar' | 'pixel';
export type Pose = 'kerja' | 'istirahat';
export type ModePomodoro = 'fokus' | 'istirahat' | 'panjang';
export type IdWidget =
  | 'jam'
  | 'kalender'
  | 'tugas'
  | 'pomodoro'
  | 'jurnal'
  | 'musik'
  | 'github'
  | 'token'
  | 'statistik'
  | 'komputer'
  | 'latar';
export type WarnaCatatan = 'kuning' | 'pink' | 'hijau' | 'biru';
export type WarnaAgenda = 'biru' | 'merah' | 'hijau' | 'kuning';
export type Suasana = 'senang' | 'semangat' | 'biasa' | 'lelah' | 'sedih';

export interface KeadaanAdegan {
  fase: FaseWaktu;
  kategori: KategoriCuaca;
  intensitas: Intensitas;
  kabut: boolean;
  anginKmh: number;
  latar: IdLatar;
  pose: Pose;
  /** Panel memakai tema gelap. */
  gelap: boolean;
  /** Adegan pagi–sore diredupkan agar serasi dengan tema gelap. */
  redup: boolean;
  kurangiAnimasi: boolean;
  beku: boolean;
  seed: number;
}
