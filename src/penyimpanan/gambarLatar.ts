import { create } from 'zustand';

const BASIS = 'dp-latar';
const TEMPAT = 'gambar';
const KUNCI = 'latar';
export const MAKS_BYTE = 30 * 1024 * 1024;

interface StoreGambarLatar {
  status: 'memuat' | 'kosong' | 'ada';
  url: string | null;
}

/** Gambar disimpan di IndexedDB karena localStorage terlalu kecil untuk berkas foto. */
export const useGambarLatar = create<StoreGambarLatar>(() => ({ status: 'memuat', url: null }));

function bukaBasis(): Promise<IDBDatabase> {
  return new Promise((selesai, gagal) => {
    const minta = indexedDB.open(BASIS, 1);
    minta.onupgradeneeded = () => minta.result.createObjectStore(TEMPAT);
    minta.onsuccess = () => selesai(minta.result);
    minta.onerror = () => gagal(minta.error);
  });
}

async function jalankan<T>(
  mode: IDBTransactionMode,
  aksi: (tempat: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const basis = await bukaBasis();
  try {
    return await new Promise<T>((selesai, gagal) => {
      const transaksi = basis.transaction(TEMPAT, mode);
      const minta = aksi(transaksi.objectStore(TEMPAT));
      transaksi.oncomplete = () => selesai(minta.result);
      transaksi.onerror = () => gagal(transaksi.error);
      transaksi.onabort = () => gagal(transaksi.error);
    });
  } finally {
    basis.close();
  }
}

function pasang(blob: Blob | null) {
  const lama = useGambarLatar.getState().url;
  useGambarLatar.setState(
    blob ? { status: 'ada', url: URL.createObjectURL(blob) } : { status: 'kosong', url: null },
  );
  if (lama) URL.revokeObjectURL(lama);
}

export async function muatGambarLatar() {
  try {
    const isi: unknown = await jalankan('readonly', (t) => t.get(KUNCI));
    pasang(isi instanceof Blob ? isi : null);
  } catch {
    pasang(null);
  }
}

async function bisaDibuka(berkas: Blob): Promise<boolean> {
  const url = URL.createObjectURL(berkas);
  try {
    const gambar = new Image();
    gambar.src = url;
    await gambar.decode();
    return gambar.naturalWidth > 0;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Mengembalikan pesan galat, atau null bila gambar terpasang. */
export async function simpanGambarLatar(berkas: File): Promise<string | null> {
  if (berkas.size > MAKS_BYTE) return 'Gambar terlalu besar, maksimal 30 MB.';
  if (!(await bisaDibuka(berkas))) return 'Berkas ini bukan gambar yang bisa dibuka.';
  const blob = new Blob([berkas], { type: berkas.type });
  let galat: string | null = null;
  try {
    await jalankan('readwrite', (t) => t.put(blob, KUNCI));
  } catch {
    galat = 'Gambar tampil, tetapi tidak bisa disimpan di browser ini.';
  }
  pasang(blob);
  return galat;
}

export async function hapusGambarLatar() {
  pasang(null);
  try {
    await jalankan('readwrite', (t) => t.delete(KUNCI));
  } catch {
    /* tidak ada yang tersimpan */
  }
}
