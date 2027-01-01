import { usePengaturan } from '@/penyimpanan/pengaturan';
import { usePratinjau } from '@/penyimpanan/pratinjau';
import type { JenisLatar } from '@/tipe';

export const PILIHAN_JENIS_LATAR: { id: JenisLatar; label: string }[] = [
  { id: 'gambar', label: 'Gambar' },
  { id: 'pixel', label: 'Pixel' },
];

export function gantiJenisLatar(jenisLatar: JenisLatar) {
  usePengaturan.getState().ubah({ jenisLatar });
  // Pratinjau waktu dan cuaca hanya bisa diatur untuk latar pixel.
  if (jenisLatar === 'gambar') usePratinjau.setState({ fase: null, cuaca: null });
}
