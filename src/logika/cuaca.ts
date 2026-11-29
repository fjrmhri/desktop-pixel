import { CUACA_TIDAK_DIKETAHUI, TABEL_KODE_WMO, type InfoCuaca } from '@/data/labelCuaca';

export function petakanKodeCuaca(kode: number): InfoCuaca {
  return TABEL_KODE_WMO.get(kode) ?? CUACA_TIDAK_DIKETAHUI;
}
