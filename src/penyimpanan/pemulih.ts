import { penyimpananAman } from './penyimpananAman';
import { useToast } from './toast';

export function pulihkanJikaGalat(nama: string, label: string, galat: unknown) {
  if (!galat) return;
  penyimpananAman.removeItem(nama);
  useToast.getState().tampilkan(`Data ${label} rusak dan diatur ulang.`);
}
