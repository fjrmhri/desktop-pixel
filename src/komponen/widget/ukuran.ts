import { UKURAN_WIDGET } from '@/logika/tataLetak';
import type { IdWidget } from '@/tipe';

export function ukuranProps(id: IdWidget | 'catatan') {
  const u = UKURAN_WIDGET[id];
  return {
    lebarAwal: u.lebar,
    tinggiAwal: u.tinggi,
    minLebar: u.minLebar,
    minTinggi: u.minTinggi,
    maksLebar: u.maksLebar,
    maksTinggi: u.maksTinggi,
    dapatDiubahUkuran: u.dapatDiubahUkuran,
  };
}
