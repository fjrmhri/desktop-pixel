import {
  AWALAN_KUNCI,
  buatCadangan,
  daftarKunci,
  namaFileCadangan,
  uraiFileCadangan,
  type HasilValidasi,
} from '@/logika/cadangan';
import { hapusGambarLatar } from '@/penyimpanan/gambarLatar';
import { kunciPenyimpanan } from '@/penyimpanan/penyimpananAman';

export function ekspor() {
  const sekarang = new Date();
  const isi = JSON.stringify(buatCadangan(localStorage, sekarang), null, 2);
  const blob = new Blob([isi], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFileCadangan(sekarang);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function bacaFileCadangan(file: File): Promise<HasilValidasi> {
  try {
    return uraiFileCadangan(await file.text());
  } catch {
    return { valid: false, alasan: 'gagal membaca file' };
  }
}

function hapusSemuaKunci() {
  for (const k of daftarKunci(localStorage)) localStorage.removeItem(k);
}

export function terapkanImpor(data: Record<string, string>) {
  kunciPenyimpanan();
  hapusSemuaKunci();
  for (const [k, v] of Object.entries(data)) {
    if (k.startsWith(AWALAN_KUNCI)) localStorage.setItem(k, v);
  }
  location.reload();
}

export async function hapusSemuaData() {
  kunciPenyimpanan();
  hapusSemuaKunci();
  await hapusGambarLatar();
  location.reload();
}
