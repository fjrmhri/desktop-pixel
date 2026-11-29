import {
  jedaPoisson,
  parameterSuasana,
  type MasukanSuasana,
  type ParameterSuasana,
} from '@/logika/suasana';
import { ambilKonteks, saatAudioSiap } from './audio';

interface Mesin {
  ctx: AudioContext;
  master: GainNode;
  hujan: GainNode;
  hembusan: GainNode;
  dengung: GainNode;
  pink: AudioBuffer;
  coklat: AudioBuffer;
  sumber: AudioScheduledSourceNode[];
  timer: ReturnType<typeof setInterval>;
  tetesBerikut: number;
  talangBerikut: number;
  mobilBerikut: number;
}

let mesin: Mesin | null = null;
let target: MasukanSuasana | null = null;
let param: ParameterSuasana | null = null;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function bufferPink(ctx: AudioContext, detik: number): AudioBuffer {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * detik), ctx.sampleRate);
  const d = b.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return b;
}

function bufferCoklat(ctx: AudioContext, detik: number): AudioBuffer {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * detik), ctx.sampleRate);
  const d = b.getChannelData(0);
  let akhir = 0;
  for (let i = 0; i < d.length; i++) {
    akhir = (akhir + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = akhir * 3.5;
  }
  return b;
}

function filter(ctx: AudioContext, jenis: BiquadFilterType, frek: number, q = 0.7) {
  const f = ctx.createBiquadFilter();
  f.type = jenis;
  f.frequency.value = frek;
  f.Q.value = q;
  return f;
}

function sumberLoop(ctx: AudioContext, buffer: AudioBuffer) {
  const s = ctx.createBufferSource();
  s.buffer = buffer;
  s.loop = true;
  s.start(0, Math.random() * buffer.duration);
  return s;
}

function bangun(ctx: AudioContext): Mesin {
  const master = ctx.createGain();
  master.gain.value = 0;
  const kaca = filter(ctx, 'lowpass', 6500);
  master.connect(kaca).connect(ctx.destination);

  const pink = bufferPink(ctx, 4);
  const coklat = bufferCoklat(ctx, 4);

  const hujan = ctx.createGain();
  hujan.gain.value = 0;
  const desis = sumberLoop(ctx, pink);
  desis
    .connect(filter(ctx, 'highpass', 500))
    .connect(filter(ctx, 'lowpass', 5000))
    .connect(hujan);
  hujan.connect(master);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const hembusan = ctx.createGain();
  hembusan.gain.value = 0;
  lfo.connect(hembusan).connect(hujan.gain);
  lfo.start();

  const dengung = ctx.createGain();
  dengung.gain.value = 0;
  const lalin = sumberLoop(ctx, coklat);
  lalin.connect(filter(ctx, 'lowpass', 220)).connect(dengung);
  dengung.connect(master);

  const m: Mesin = {
    ctx,
    master,
    hujan,
    hembusan,
    dengung,
    pink,
    coklat,
    sumber: [desis, lalin, lfo],
    timer: setInterval(() => jadwalkan(), 100),
    tetesBerikut: ctx.currentTime,
    talangBerikut: ctx.currentTime + 1,
    mobilBerikut: ctx.currentTime + rand(1, 4),
  };
  return m;
}

function tetes(m: Mesin, t: number) {
  const { ctx } = m;
  const s = ctx.createBufferSource();
  s.buffer = m.pink;
  const f = filter(ctx, 'bandpass', rand(1800, 5200), 1.5);
  const g = ctx.createGain();
  const puncak = rand(0.15, 0.45);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(puncak, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.02, 0.05));
  const pan = ctx.createStereoPanner();
  pan.pan.value = rand(-0.8, 0.8);
  s.connect(f).connect(g).connect(pan).connect(m.master);
  s.start(t, Math.random() * (m.pink.duration - 0.1), 0.06);
}

function talang(m: Mesin, t: number) {
  const { ctx } = m;
  const o = ctx.createOscillator();
  o.type = 'sine';
  const frek = rand(900, 1500);
  o.frequency.setValueAtTime(frek, t);
  o.frequency.exponentialRampToValueAtTime(frek * 0.7, t + 0.12);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  const pan = ctx.createStereoPanner();
  pan.pan.value = rand(-0.6, 0.6);
  o.connect(g).connect(pan).connect(m.master);
  o.start(t);
  o.stop(t + 0.16);
}

function mobil(m: Mesin, t: number, basah: boolean) {
  const { ctx } = m;
  const durasi = rand(3.5, 6);
  const arah = Math.random() < 0.5 ? 1 : -1;
  const pan = ctx.createStereoPanner();
  pan.pan.setValueAtTime(-0.9 * arah, t);
  pan.pan.linearRampToValueAtTime(0.9 * arah, t + durasi);
  pan.connect(m.master);
  const puncak = t + durasi * rand(0.4, 0.6);

  const mesinMobil = ctx.createBufferSource();
  mesinMobil.buffer = m.coklat;
  const bp = filter(ctx, 'bandpass', 250, 0.9);
  bp.frequency.setValueAtTime(220, t);
  bp.frequency.linearRampToValueAtTime(rand(600, 850), puncak);
  bp.frequency.linearRampToValueAtTime(200, t + durasi);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(rand(0.18, 0.3), puncak);
  g.gain.linearRampToValueAtTime(0, t + durasi);
  mesinMobil.connect(bp).connect(g).connect(pan);
  mesinMobil.loop = true;
  mesinMobil.start(t, Math.random() * m.coklat.duration);
  mesinMobil.stop(t + durasi);

  if (!basah) return;
  const ban = ctx.createBufferSource();
  ban.buffer = m.pink;
  const hp = filter(ctx, 'highpass', 1500);
  const gb = ctx.createGain();
  gb.gain.setValueAtTime(0, t);
  gb.gain.linearRampToValueAtTime(rand(0.1, 0.16), puncak);
  gb.gain.linearRampToValueAtTime(0, t + durasi);
  ban.connect(hp).connect(gb).connect(pan);
  ban.loop = true;
  ban.start(t, Math.random() * m.pink.duration);
  ban.stop(t + durasi);
}

function jadwalkan() {
  const m = mesin;
  if (!m || !param || param.master <= 0) return;
  const kini = m.ctx.currentTime;
  const batas = kini + 0.25;
  if (m.tetesBerikut < kini) m.tetesBerikut = kini;
  while (m.tetesBerikut < batas && param.tetesPerDetik > 0) {
    tetes(m, m.tetesBerikut);
    m.tetesBerikut += jedaPoisson(param.tetesPerDetik, Math.random());
  }
  if (param.tetesPerDetik <= 0) m.tetesBerikut = kini;
  if (m.talangBerikut < kini) m.talangBerikut = kini;
  while (m.talangBerikut < batas && param.talangPerDetik > 0) {
    talang(m, m.talangBerikut);
    m.talangBerikut += jedaPoisson(param.talangPerDetik, Math.random());
  }
  if (param.talangPerDetik <= 0) m.talangBerikut = kini;
  if (kini >= m.mobilBerikut) {
    mobil(m, kini + 0.05, param.basah);
    m.mobilBerikut = kini + rand(param.jedaMobil[0], param.jedaMobil[1]);
  }
}

function terapkan() {
  const m = mesin;
  if (!m || !param) return;
  const t = m.ctx.currentTime;
  m.master.gain.setTargetAtTime(param.master, t, 0.6);
  m.hujan.gain.setTargetAtTime(param.hujan, t, 1.2);
  m.hembusan.gain.setTargetAtTime(param.hujan * (0.08 + 0.3 * param.angin), t, 1.2);
  m.dengung.gain.setTargetAtTime(param.dengung, t, 1.5);
}

function mulaiBila(ctx: AudioContext | null) {
  if (!ctx || mesin || !target?.aktif) return;
  mesin = bangun(ctx);
  terapkan();
}

saatAudioSiap((ctx) => mulaiBila(ctx));

export function aturSuasana(m: MasukanSuasana) {
  target = m;
  param = parameterSuasana(m);
  mulaiBila(ambilKonteks());
  terapkan();
}

export function guntur() {
  const m = mesin;
  if (!m || !param || param.master <= 0) return;
  const { ctx } = m;
  const t = ctx.currentTime + rand(0.4, 1.8);
  const s = ctx.createBufferSource();
  s.buffer = m.coklat;
  const lp = filter(ctx, 'lowpass', 400);
  lp.frequency.setValueAtTime(420, t);
  lp.frequency.exponentialRampToValueAtTime(90, t + 4);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.9, t + 0.08);
  g.gain.setTargetAtTime(0.35, t + 0.1, 0.4);
  const gemuruh = rand(0.8, 1.6);
  g.gain.linearRampToValueAtTime(rand(0.5, 0.7), t + gemuruh);
  g.gain.setTargetAtTime(0, t + gemuruh + 0.1, 1.1);
  s.connect(lp).connect(g).connect(m.master);
  s.start(t, Math.random() * 0.5);
  s.stop(t + 6);
  if (Math.random() < 0.5) {
    const k = ctx.createBufferSource();
    k.buffer = m.pink;
    const hp = filter(ctx, 'highpass', 900);
    const gk = ctx.createGain();
    gk.gain.setValueAtTime(0, t);
    gk.gain.linearRampToValueAtTime(0.35, t + 0.01);
    gk.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    k.connect(hp).connect(gk).connect(m.master);
    k.start(t, Math.random(), 0.35);
  }
}

export function hentikanSuasana() {
  const m = mesin;
  if (!m) return;
  clearInterval(m.timer);
  for (const s of m.sumber) {
    try {
      s.stop();
    } catch {
      /* sudah berhenti */
    }
  }
  m.master.disconnect();
  mesin = null;
}
