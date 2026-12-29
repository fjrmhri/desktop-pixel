import {
  buatKucing,
  langkahKucing,
  posisiGambar,
  reaksiKucing,
  type Kucing,
} from '@/logika/kucing';
import type { IdLatar, KeadaanAdegan } from '@/tipe';
import { buatAcak } from './acak';
import { buatKanvas } from './gambar';
import { hitTest, type Sasaran } from './interaksi';
import { buatCuacaJendela } from './lapisan/cuacaJendela';
import { buatDekorasi } from './lapisan/dekorasi';
import { buatKarakter } from './lapisan/karakter';
import { buatKota } from './lapisan/kota';
import { buatLapisanKucing } from './lapisan/kucing';
import { gambarBingkaiJendela, gambarLampuGantung } from './lapisan/jendela';
import { buatLangit } from './lapisan/langit';
import { muatPemandangan, type Pemandangan } from './lapisan/pemandangan';
import { buatPejalanKaki } from './lapisan/pejalanKaki';
import { buatPerabot } from './lapisan/perabot';
import {
  buatDebu,
  gambarBerkas,
  gambarGlow,
  terapkanRedup,
  terapkanTint,
} from './lapisan/pencahayaan';
import { buatRuangan } from './lapisan/ruangan';
import type { Konteks } from './lapisan/konteks';
import { muatDaftarAset } from '@/layanan/daftarAset';
import { MANIFEST } from './manifest';

export interface OpsiMesin {
  kanvas: HTMLCanvasElement;
  wrapper: HTMLElement;
  ambilKeadaan: () => KeadaanAdegan;
  ambilNamaKucing: () => string;
  ambilMusik: () => boolean;
  klikKarakter: () => void;
  klikBuku: () => void;
  skala: () => number;
  ekspor?: 'ruangan' | null;
  saatPetir?: () => void;
}

export interface Mesin {
  mulai: () => void;
  hentikan: () => void;
}

const INTERVAL_GAMBAR_MS = 33;
const INTERVAL_STATIS_MS = 60_000;
const DURASI_TRANSISI = 1.5;
const DURASI_GANTI_LATAR = 0.9;

function laporkanGalat(nama: string, e: unknown, sudah: Set<string>) {
  if (sudah.has(nama)) return;
  sudah.add(nama);
  console.error(`Lapisan "${nama}" dinonaktifkan karena galat:`, e);
}

export function buatMesin(o: OpsiMesin): Mesin {
  const { stage } = MANIFEST;
  const ctx = o.kanvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  o.kanvas.width = stage.lebar;
  o.kanvas.height = stage.tinggi;

  const [luar, ctxLuar] = buatKanvas(stage.lebar, stage.tinggi);
  const [dalam, ctxDalam] = buatKanvas(stage.lebar, stage.tinggi);
  const [snapshot, ctxSnapshot] = buatKanvas(stage.lebar, stage.tinggi);
  const [topeng, ctxTopeng] = buatKanvas(stage.lebar, stage.tinggi);
  const [latarLama, ctxLatarLama] = buatKanvas(stage.lebar, stage.tinggi);

  const keadaanAwal = o.ambilKeadaan();
  const acak = buatAcak(keadaanAwal.seed);
  const acakKucing = buatAcak(keadaanAwal.seed + 5);
  const d = new Date();
  const tanggalSeed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

  const langit = buatLangit();
  const kota = buatKota();
  const pejalan = buatPejalanKaki(keadaanAwal.seed);
  const cuacaKamar = buatCuacaJendela(keadaanAwal.seed, () => o.saatPetir?.());
  let cuacaJendela = cuacaKamar;
  const perabot = buatPerabot();
  const karakter = buatKarakter(keadaanAwal.seed);
  const lapKucing = buatLapisanKucing();
  const debu = buatDebu(keadaanAwal.seed);
  const dekorasi = buatDekorasi(keadaanAwal.seed);

  let ruangan: HTMLCanvasElement | null = null;
  let pemandangan: Pemandangan | null = null;
  let latarTerpasang: IdLatar | null = null;
  let latarDiminta: IdLatar | null = null;
  let sisaGantiLatar = 0;
  let kucing: Kucing = buatKucing(acakKucing, {
    x: MANIFEST.kucing.awal[0],
    y: MANIFEST.kucing.awal[1],
  });
  let hover: Sasaran | null = null;
  let waktu = 0;
  let waktuTerakhir = 0;
  let gambarTerakhir = 0;
  let idRaf = 0;
  let berjalan = false;
  let generasi = 0;
  let kunciLalu = '';
  let sisaTransisi = 0;
  let sudahSiap = false;
  let kucingLalu = '';
  let kotor = true;
  const nonaktif = new Set<string>();

  function aman(nama: string, fn: () => void) {
    if (nonaktif.has(nama)) return;
    try {
      fn();
    } catch (e) {
      nonaktif.add(nama);
      laporkanGalat(nama, e, new Set());
    }
  }

  function kunci(k: KeadaanAdegan) {
    return `${k.fase}|${k.kategori}|${k.kabut}|${k.intensitas}|${k.redup}`;
  }

  function konteks(k: KeadaanAdegan, dt: number): Konteks {
    const gerak = !(k.kurangiAnimasi || k.beku);
    return { k, t: gerak ? waktu : 0, dt, gerak, acak, tanggalSeed };
  }

  function perbarui(k: KeadaanAdegan, dt: number) {
    const c = konteks(k, dt);
    waktu += dt;
    if (pemandangan) {
      const p = pemandangan;
      aman('pemandangan', () => p.perbarui(c));
    } else {
      aman('langit', () => langit.perbarui(c));
      aman('kota', () => kota.perbarui(c));
      aman('pejalanKaki', () => pejalan.perbarui(c));
    }
    aman('cuaca', () => cuacaJendela.perbarui(c));
    aman('karakter', () => karakter.perbarui(c));
    aman('debu', () => debu.perbarui(c));
    aman('dekorasi', () => dekorasi.perbarui(c, o.ambilMusik()));
    if (c.gerak || kucing.state === 'reaksi') {
      kucing = langkahKucing(kucing, dt, acakKucing, MANIFEST.kucing);
    }
    if (sisaTransisi > 0) sisaTransisi = Math.max(0, sisaTransisi - dt);
    if (sisaGantiLatar > 0) sisaGantiLatar = Math.max(0, sisaGantiLatar - dt);
  }

  function gambarLuar(c: Konteks) {
    const kaca = pemandangan?.konfig.bukaan ?? MANIFEST.jendela.kaca;
    const k = c.k;
    ctxLuar.clearRect(0, 0, stage.lebar, stage.tinggi);
    ctxLuar.save();
    ctxLuar.beginPath();
    ctxLuar.rect(kaca.x, kaca.y, kaca.w, kaca.h);
    ctxLuar.clip();
    if (pemandangan) {
      const p = pemandangan;
      aman('pemandangan', () => p.gambar(ctxLuar, c));
    } else {
      aman('langit', () => {
        langit.gambarLangit(ctxLuar, k);
        langit.gambarBenda(ctxLuar, c);
        langit.gambarAwan(ctxLuar, c);
      });
      aman('kota', () => {
        kota.gambar(ctxLuar, k);
        kota.gambarLampuJalan(ctxLuar, k);
      });
      aman('pejalanKaki', () => pejalan.gambar(ctxLuar, c));
    }
    aman('cuaca', () => {
      cuacaJendela.gambarHujan(ctxLuar, k);
      cuacaJendela.gambarPetir(ctxLuar, k);
      cuacaJendela.gambarKabut(ctxLuar, k);
    });
    if (sisaTransisi > 0) {
      ctxLuar.save();
      ctxLuar.globalAlpha = sisaTransisi / DURASI_TRANSISI;
      ctxLuar.drawImage(snapshot, 0, 0);
      ctxLuar.restore();
    }
    if (!pemandangan) aman('kaca', () => cuacaJendela.gambarKaca(ctxLuar, k));
    ctxLuar.restore();
  }

  function gambarDalam(c: Konteks) {
    const k = c.k;
    ctxDalam.clearRect(0, 0, stage.lebar, stage.tinggi);
    if (pemandangan) {
      const p = pemandangan;
      aman('teras', () => p.gambarTeras(ctxDalam, c));
    } else {
      if (ruangan) ctxDalam.drawImage(ruangan, 0, 0);
      aman('jendela', () => {
        gambarBingkaiJendela(ctxDalam);
        dekorasi.gambarTali(ctxDalam, c);
        dekorasi.gambarNeonMati(ctxDalam, k);
        gambarLampuGantung(ctxDalam);
      });
    }
    aman('sinar', () => pemandangan?.gambarSinar(ctxDalam, c));
    aman('perabot', () => perabot.gambar(ctxDalam, c, hover === 'buku', !pemandangan));
    const kucingDiMeja = kucing.lantai === 'meja' && kucing.state !== 'lompat';
    if (kucingDiMeja) aman('kucing', () => lapKucing.gambar(ctxDalam, kucing, c.gerak, c.t));
    aman('karakter', () => karakter.gambar(ctxDalam, c));
    if (!kucingDiMeja) aman('kucing', () => lapKucing.gambar(ctxDalam, kucing, c.gerak, c.t));
    aman('tint', () => {
      if (!pemandangan) {
        terapkanTint(ctxDalam, k);
        return;
      }
      ctxTopeng.clearRect(0, 0, stage.lebar, stage.tinggi);
      ctxTopeng.drawImage(dalam, 0, 0);
      pemandangan.gambarTeduh(ctxDalam, c);
      terapkanTint(ctxDalam, k, topeng);
      pemandangan.gambarTepi(ctxDalam, topeng, c);
    });
    aman('cahayaLantai', () => pemandangan?.gambarCahaya(ctxDalam, c));
  }

  function gambarEksporRuangan() {
    ctx.clearRect(0, 0, stage.lebar, stage.tinggi);
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(0, 0, stage.lebar, stage.tinggi);
    if (ruangan) ctx.drawImage(ruangan, 0, 0);
    gambarBingkaiJendela(ctx);
    gambarLampuGantung(ctx);
  }

  function gambarSemua(k: KeadaanAdegan, dt: number) {
    if (o.ekspor === 'ruangan') {
      gambarEksporRuangan();
      return;
    }
    const key = kunci(k);
    if (key !== kunciLalu) {
      if (kunciLalu !== '' && !k.beku && !k.kurangiAnimasi) {
        ctxSnapshot.clearRect(0, 0, stage.lebar, stage.tinggi);
        ctxSnapshot.drawImage(luar, 0, 0);
        sisaTransisi = DURASI_TRANSISI;
      } else sisaTransisi = 0;
      kunciLalu = key;
    }
    const c = konteks(k, dt);
    gambarLuar(c);
    gambarDalam(c);

    ctx.clearRect(0, 0, stage.lebar, stage.tinggi);
    ctx.drawImage(luar, 0, 0);
    ctx.drawImage(dalam, 0, 0);
    aman('redup', () => terapkanRedup(ctx, k));
    aman('asap', () => karakter.gambarAsap(ctx, c));
    aman('dekorasi', () => dekorasi.gambarAtas(ctx, c, o.ambilMusik(), !pemandangan));
    aman('glow', () => {
      const bara = karakter.anchorBara(k.pose, c.t, c.gerak);
      gambarGlow(
        ctx,
        k,
        bara,
        karakter.hisap(k.pose, c.t, c.gerak),
        pemandangan?.konfig.lentera,
        c.t,
      );
      if (!pemandangan) gambarBerkas(ctx, k);
    });
    aman('nyaman', () => pemandangan?.gambarNyaman(ctx, c));
    aman('debu', () => debu.gambar(ctx, c));
    const kilat = cuacaJendela.kilatGlobal();
    if (kilat > 0 && k.kategori === 'badai') {
      ctx.save();
      ctx.globalAlpha = 0.5 * kilat;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, stage.lebar, stage.tinggi);
      ctx.restore();
    }
    if (sisaGantiLatar > 0) {
      ctx.save();
      ctx.globalAlpha = sisaGantiLatar / DURASI_GANTI_LATAR;
      ctx.drawImage(latarLama, 0, 0);
      ctx.restore();
    }
  }

  function pasangLatar(id: IdLatar, p: Pemandangan | null) {
    const k = o.ambilKeadaan();
    if (latarTerpasang && !k.beku && !k.kurangiAnimasi) {
      ctxLatarLama.clearRect(0, 0, stage.lebar, stage.tinggi);
      ctxLatarLama.drawImage(o.kanvas, 0, 0);
      sisaGantiLatar = DURASI_GANTI_LATAR;
    }
    pemandangan = p;
    cuacaJendela = p
      ? buatCuacaJendela(k.seed, () => o.saatPetir?.(), p.konfig.bukaan)
      : cuacaKamar;
    nonaktif.delete('pemandangan');
    latarTerpasang = id;
    kunciLalu = '';
    kotor = true;
    o.wrapper.dataset.latar = id;
  }

  async function gantiLatar(id: IdLatar) {
    if (id === latarDiminta) return;
    latarDiminta = id;
    try {
      const p = id === 'kamar' ? null : await muatPemandangan(id, keadaanAwal.seed);
      if (!p && !ruangan) await muatRuangan();
      if (latarDiminta === id) pasangLatar(id, p);
    } catch (e) {
      if (latarDiminta !== id) return;
      console.warn(`Latar "${id}" tidak dapat dimuat:`, e);
      if (latarTerpasang) return;
      await muatRuangan();
      pasangLatar('kamar', null);
    }
  }

  function perbaruiAtribut() {
    const ds = o.wrapper.dataset;
    if (ds.kucing !== kucing.state) ds.kucing = kucing.state;
    const pos = posisiGambar(kucing);
    const x = String(Math.round(pos.x));
    const y = String(Math.round(pos.y));
    if (ds.kucingX !== x) ds.kucingX = x;
    if (ds.kucingY !== y) ds.kucingY = y;
    if (ds.kucingLantai !== kucing.lantai) ds.kucingLantai = kucing.lantai;
  }

  function stageDari(e: PointerEvent | MouseEvent): [number, number] {
    const rect = o.kanvas.getBoundingClientRect();
    const skala = o.skala() || 1;
    return [(e.clientX - rect.left) / skala, (e.clientY - rect.top) / skala];
  }

  function saatGerak(e: PointerEvent) {
    const [x, y] = stageDari(e);
    const baru = hitTest(x, y, posisiGambar(kucing));
    if (baru === hover) return;
    hover = baru;
    o.kanvas.style.cursor = baru ? 'pointer' : 'default';
    const nama = o.ambilNamaKucing();
    const judul =
      baru === 'karakter'
        ? 'Klik untuk ganti pose'
        : baru === 'buku'
          ? 'Buka jurnal'
          : baru === 'kucing'
            ? nama
            : '';
    if (judul) o.kanvas.title = judul;
    else o.kanvas.removeAttribute('title');
    kotor = true;
  }

  function saatKeluar() {
    if (hover === null) return;
    hover = null;
    o.kanvas.style.cursor = 'default';
    o.kanvas.removeAttribute('title');
    kotor = true;
  }

  function saatKlik(e: MouseEvent) {
    const [x, y] = stageDari(e);
    const sasaran = hitTest(x, y, posisiGambar(kucing));
    if (sasaran === 'kucing') {
      kucing = reaksiKucing(kucing);
      kotor = true;
    } else if (sasaran === 'buku') o.klikBuku();
    else if (sasaran === 'karakter') o.klikKarakter();
  }

  function bingkai(sekarang: number) {
    if (!berjalan) return;
    idRaf = requestAnimationFrame(bingkai);
    const dt = Math.min(0.1, Math.max(0, (sekarang - waktuTerakhir) / 1000));
    waktuTerakhir = sekarang;
    const k = o.ambilKeadaan();
    if (k.latar !== latarDiminta) void gantiLatar(k.latar);
    const bergerak = !(k.kurangiAnimasi || k.beku);
    perbarui(k, dt);

    const lewat = sekarang - gambarTerakhir;
    const key = kunci(k) + k.pose + (o.ambilMusik() ? 'm' : '');
    const berubah = key !== kunciStatis || kucing.state === 'reaksi' || kotor;
    if (bergerak ? lewat >= INTERVAL_GAMBAR_MS - 1 : berubah || lewat >= INTERVAL_STATIS_MS) {
      gambarSemua(k, lewat / 1000);
      kunciStatis = key;
      kotor = false;
      gambarTerakhir = sekarang;
      perbaruiAtribut();
      if (!sudahSiap) {
        sudahSiap = true;
        o.wrapper.dataset.siap = '1';
      }
    }
    const tandaKucing = `${kucing.state}${Math.round(kucing.x)},${Math.round(kucing.y)}`;
    if (tandaKucing !== kucingLalu) {
      kucingLalu = tandaKucing;
      perbaruiAtribut();
    }
  }

  let kunciStatis = '';

  async function muatRuangan() {
    let gambar: HTMLImageElement | null = null;
    try {
      const daftar = await muatDaftarAset();
      if (daftar.ruangan) {
        gambar = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('gagal memuat ruangan'));
          img.src = `/aset/${daftar.ruangan}`;
        });
      }
    } catch (e) {
      console.warn('Ruangan dari gambar tidak dapat dimuat, memakai ruangan prosedural:', e);
      gambar = null;
    }
    ruangan = buatRuangan(gambar);
    o.wrapper.dataset.ruangan = gambar ? 'gambar' : 'prosedural';
  }

  return {
    mulai() {
      if (berjalan) return;
      berjalan = true;
      const g = ++generasi;
      o.kanvas.addEventListener('pointermove', saatGerak);
      o.kanvas.addEventListener('pointerleave', saatKeluar);
      o.kanvas.addEventListener('click', saatKlik);
      void gantiLatar(o.ambilKeadaan().latar).then(() => {
        if (!berjalan || g !== generasi) return;
        waktuTerakhir = performance.now();
        idRaf = requestAnimationFrame(bingkai);
      });
    },
    hentikan() {
      berjalan = false;
      cancelAnimationFrame(idRaf);
      o.kanvas.removeEventListener('pointermove', saatGerak);
      o.kanvas.removeEventListener('pointerleave', saatKeluar);
      o.kanvas.removeEventListener('click', saatKlik);
    },
  };
}
