'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeadaanAdegan } from '@/tipe';
import { hitungSkala } from './interaksi';
import { kategoriData, labelAria } from './keadaan';
import { MANIFEST } from './manifest';
import { buatMesin } from './mesin';

interface Props {
  keadaan: KeadaanAdegan;
  namaKucing: string;
  musik: boolean;
  ekspor?: 'ruangan' | null;
  onPetir?: () => void;
  onKlikKarakter: () => void;
  onKlikBuku: () => void;
}

function skalaSekarang() {
  return hitungSkala(window.innerWidth, window.innerHeight);
}

export default function KanvasAdegan({
  keadaan,
  namaKucing,
  musik,
  ekspor = null,
  onPetir,
  onKlikKarakter,
  onKlikBuku,
}: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const keadaanRef = useRef(keadaan);
  const namaRef = useRef(namaKucing);
  const musikRef = useRef(musik);
  const klikKarakterRef = useRef(onKlikKarakter);
  const klikBukuRef = useRef(onKlikBuku);
  const petirRef = useRef(onPetir);
  const skalaRef = useRef(1);
  const [skala, setSkala] = useState<number>(skalaSekarang);
  const [ukuranVp, setUkuranVp] = useState<[number, number]>(() => [
    window.innerWidth,
    window.innerHeight,
  ]);

  useLayoutEffect(() => {
    keadaanRef.current = keadaan;
    namaRef.current = namaKucing;
    musikRef.current = musik;
    klikKarakterRef.current = onKlikKarakter;
    klikBukuRef.current = onKlikBuku;
    petirRef.current = onPetir;
    skalaRef.current = skala;
  });

  useEffect(() => {
    const ubah = () => {
      setSkala(skalaSekarang());
      setUkuranVp([window.innerWidth, window.innerHeight]);
    };
    window.addEventListener('resize', ubah);
    return () => window.removeEventListener('resize', ubah);
  }, []);

  useEffect(() => {
    const k = kanvas.current;
    const w = wrapper.current;
    if (!k || !w) return;
    const mesin = buatMesin({
      kanvas: k,
      wrapper: w,
      ambilKeadaan: () => keadaanRef.current,
      ambilNamaKucing: () => namaRef.current,
      ambilMusik: () => musikRef.current,
      klikKarakter: () => klikKarakterRef.current(),
      klikBuku: () => klikBukuRef.current(),
      skala: () => skalaRef.current,
      ekspor,
      saatPetir: () => petirRef.current?.(),
    });
    mesin.mulai();
    return () => mesin.hentikan();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mesin dibuat sekali; mode ekspor hanya dari URL saat muat
  }, []);

  const lebar = MANIFEST.stage.lebar * skala;
  const tinggi = MANIFEST.stage.tinggi * skala;

  return (
    <div
      ref={wrapper}
      role="img"
      aria-label={labelAria(keadaan)}
      data-fase={keadaan.fase}
      data-cuaca={kategoriData(keadaan)}
      data-intensitas={keadaan.intensitas}
      data-pose={keadaan.pose}
      data-skala={skala}
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0, background: '#110F17' }}
    >
      <canvas
        ref={kanvas}
        className="piksel"
        style={{
          position: 'absolute',
          width: lebar,
          height: tinggi,
          left: (ukuranVp[0] - lebar) / 2,
          top: (ukuranVp[1] - tinggi) / 2,
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
}
