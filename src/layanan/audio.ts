export interface Nada {
  frekuensi: number;
  mulai: number;
  durasi: number;
}

export const GAIN_NADA = 0.08;
export const SERANG_DETIK = 0.005;
export const LEPAS_DETIK = 0.06;

export function rencanaNada(): Nada[] {
  return [
    { frekuensi: 1047, mulai: 0, durasi: 0.12 },
    { frekuensi: 1319, mulai: 0.12, durasi: 0.12 },
    { frekuensi: 1568, mulai: 0.24, durasi: 0.24 },
  ];
}

let konteks: AudioContext | null = null;
let berkasSelesai: HTMLAudioElement | null = null;
let berkasGagal = false;

export type JenisBunyi = 'berkas' | 'chiptune';
export const BERKAS_BUNYI = '/suara/selesai.mp3';
const VOLUME_BERKAS = 0.6;

function siapkanBerkas() {
  if (berkasSelesai || berkasGagal) return;
  const a = new Audio(BERKAS_BUNYI);
  a.preload = 'auto';
  a.volume = VOLUME_BERKAS;
  a.addEventListener('error', () => {
    berkasGagal = true;
    berkasSelesai = null;
  });
  berkasSelesai = a;
}

const pendengarSiap = new Set<(ctx: AudioContext) => void>();

export function ambilKonteks(): AudioContext | null {
  return konteks && konteks.state === 'running' ? konteks : null;
}

export function saatAudioSiap(fn: (ctx: AudioContext) => void): () => void {
  pendengarSiap.add(fn);
  return () => pendengarSiap.delete(fn);
}

function beriTahuSiap() {
  if (!konteks || konteks.state !== 'running') return;
  for (const fn of pendengarSiap) fn(konteks);
}

function buka() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!konteks) konteks = new Ctor();
    if (konteks.state === 'suspended') void konteks.resume().then(beriTahuSiap);
    else beriTahuSiap();
    siapkanBerkas();
  } catch {
    /* audio tidak tersedia */
  }
}

export function pasangPembukaAudio(): () => void {
  window.addEventListener('pointerdown', buka);
  window.addEventListener('keydown', buka);
  return () => {
    window.removeEventListener('pointerdown', buka);
    window.removeEventListener('keydown', buka);
  };
}

export function bunyiSelesai(aktif: boolean, jenis: JenisBunyi = 'berkas') {
  if (!aktif) return;
  if (jenis === 'berkas' && berkasSelesai && !berkasGagal) {
    const a = berkasSelesai;
    a.currentTime = 0;
    void a.play().catch(() => bunyiChiptune());
    return;
  }
  bunyiChiptune();
}

function bunyiChiptune() {
  if (!konteks || konteks.state !== 'running') return;
  const ctx = konteks;
  const t0 = ctx.currentTime + 0.02;
  for (const n of rencanaNada()) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = n.frekuensi;
    const awal = t0 + n.mulai;
    const akhir = awal + n.durasi;
    gain.gain.setValueAtTime(0, awal);
    gain.gain.linearRampToValueAtTime(GAIN_NADA, awal + SERANG_DETIK);
    gain.gain.setValueAtTime(GAIN_NADA, Math.max(awal + SERANG_DETIK, akhir - LEPAS_DETIK));
    gain.gain.linearRampToValueAtTime(0, akhir);
    osc.connect(gain).connect(ctx.destination);
    osc.start(awal);
    osc.stop(akhir + 0.01);
  }
}
