import {
  indeksBerikut,
  indeksSebelum,
  validasiDaftar,
  type Genre,
  type Lagu,
} from '@/logika/musik';
import { useMusik, useStatusMusik } from '@/penyimpanan/musik';

let audio: HTMLAudioElement | null = null;
let srcAktif = '';
let gagalBeruntun = 0;

function laguAktif(): Lagu | null {
  const { genre, indeks } = useMusik.getState();
  const daftar = useStatusMusik.getState().daftar[genre];
  if (daftar.length === 0) return null;
  return daftar[Math.min(indeks[genre], daftar.length - 1)] ?? null;
}

function pastikanAudio(): HTMLAudioElement {
  if (audio) return audio;
  const a = new Audio();
  a.preload = 'none';
  a.volume = useMusik.getState().volume;
  a.addEventListener('play', () => useStatusMusik.setState({ memutar: true, galat: false }));
  a.addEventListener('pause', () => useStatusMusik.setState({ memutar: false }));
  a.addEventListener('timeupdate', () => useStatusMusik.setState({ posisi: a.currentTime }));
  a.addEventListener('loadedmetadata', () => {
    gagalBeruntun = 0;
    useStatusMusik.setState({ durasi: a.duration, posisi: a.currentTime });
  });
  a.addEventListener('ended', () => berikut(true));
  a.addEventListener('error', () => {
    if (!a.src) return;
    useStatusMusik.setState({ galat: true, memutar: false });
    gagalBeruntun++;
    if (gagalBeruntun < 3) berikut(true);
  });
  audio = a;
  return a;
}

function pasangLagu(putar: boolean) {
  const lagu = laguAktif();
  const a = pastikanAudio();
  if (!lagu) {
    a.pause();
    return;
  }
  if (srcAktif !== lagu.src) {
    srcAktif = lagu.src;
    a.src = lagu.src;
    useStatusMusik.setState({ posisi: 0, durasi: 0 });
  }
  if (putar) void a.play().catch(() => useStatusMusik.setState({ memutar: false }));
}

export async function muatDaftarMusik() {
  try {
    const res = await fetch('/musik/daftar-musik.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    const daftar = validasiDaftar(await res.json());
    const ada = Object.values(daftar).some((l) => l.length > 0);
    useStatusMusik.setState({ daftar, muat: ada ? 'siap' : 'kosong' });
  } catch {
    useStatusMusik.setState({ muat: 'kosong' });
  }
}

export function putar() {
  pasangLagu(true);
}

export function jeda() {
  audio?.pause();
}

export function alihPutar() {
  if (useStatusMusik.getState().memutar) jeda();
  else putar();
}

export function berikut(putarSetelah = useStatusMusik.getState().memutar) {
  const { genre, indeks, acak, setIndeks } = useMusik.getState();
  const jumlah = useStatusMusik.getState().daftar[genre].length;
  setIndeks(genre, indeksBerikut(indeks[genre], jumlah, acak, Math.random));
  pasangLagu(putarSetelah);
}

export function sebelum() {
  const a = audio;
  if (a && a.currentTime > 3) {
    a.currentTime = 0;
    return;
  }
  const memutar = useStatusMusik.getState().memutar;
  const { genre, indeks, setIndeks } = useMusik.getState();
  const jumlah = useStatusMusik.getState().daftar[genre].length;
  setIndeks(genre, indeksSebelum(indeks[genre], jumlah));
  pasangLagu(memutar);
}

export function pilihGenre(genre: Genre) {
  const memutar = useStatusMusik.getState().memutar;
  useMusik.getState().ubah({ genre });
  pasangLagu(memutar);
}

export function aturVolume(volume: number) {
  const v = Math.min(1, Math.max(0, volume));
  useMusik.getState().ubah({ volume: v });
  if (audio) audio.volume = v;
}

export function cari(detik: number) {
  if (!audio || !Number.isFinite(audio.duration)) return;
  audio.currentTime = Math.min(Math.max(0, detik), audio.duration);
}

export function hentikanPemutar() {
  if (!audio) return;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  audio = null;
  srcAktif = '';
}
