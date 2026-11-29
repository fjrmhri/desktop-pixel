export type JenisLibur = 'libur' | 'cuti';

export interface HariLibur {
  tanggal: string;
  nama: string;
  jenis: JenisLibur;
}

type Baris = [string, string, JenisLibur];

function bangun(tahun: number, baris: Baris[]): HariLibur[] {
  return baris
    .map(([md, nama, jenis]) => ({ tanggal: `${tahun}-${md}`, nama, jenis }))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

const L = 'libur' as const;
const C = 'cuti' as const;

export const DATA_LIBUR: Record<number, HariLibur[]> = {
  2026: bangun(2026, [
    ['01-01', 'Tahun Baru 2026 Masehi', L],
    ['01-16', 'Isra Mikraj Nabi Muhammad SAW', L],
    ['02-16', 'Tahun Baru Imlek 2577 Kongzili', C],
    ['02-17', 'Tahun Baru Imlek 2577 Kongzili', L],
    ['03-18', 'Hari Suci Nyepi (Tahun Baru Saka 1948)', C],
    ['03-19', 'Hari Suci Nyepi (Tahun Baru Saka 1948)', L],
    ['03-20', 'Idul Fitri 1447 H', C],
    ['03-21', 'Idul Fitri 1447 H', L],
    ['03-22', 'Idul Fitri 1447 H', L],
    ['03-23', 'Idul Fitri 1447 H', C],
    ['03-24', 'Idul Fitri 1447 H', C],
    ['04-03', 'Wafat Yesus Kristus', L],
    ['04-05', 'Kebangkitan Yesus Kristus (Paskah)', L],
    ['05-01', 'Hari Buruh Internasional', L],
    ['05-14', 'Kenaikan Yesus Kristus', L],
    ['05-15', 'Kenaikan Yesus Kristus', C],
    ['05-27', 'Idul Adha 1447 H', L],
    ['05-28', 'Idul Adha 1447 H', C],
    ['05-31', 'Hari Raya Waisak 2570 BE', L],
    ['06-01', 'Hari Lahir Pancasila', L],
    ['06-16', '1 Muharam Tahun Baru Islam 1448 H', L],
    ['08-17', 'Proklamasi Kemerdekaan', L],
    ['08-25', 'Maulid Nabi Muhammad SAW', L],
    ['12-24', 'Kelahiran Yesus Kristus', C],
    ['12-25', 'Kelahiran Yesus Kristus', L],
  ]),
  2027: bangun(2027, [
    ['01-01', 'Tahun Baru 2027 Masehi', L],
    ['01-05', 'Isra Mikraj Nabi Muhammad SAW 1448 H', L],
    ['02-05', 'Tahun Baru Imlek 2578 Kongzili', C],
    ['02-06', 'Tahun Baru Imlek 2578 Kongzili', L],
    ['03-08', 'Hari Suci Nyepi (Tahun Baru Saka 1949)', L],
    ['03-09', 'Idul Fitri 1448 H', C],
    ['03-10', 'Idul Fitri 1448 H', L],
    ['03-11', 'Idul Fitri 1448 H', L],
    ['03-12', 'Idul Fitri 1448 H', C],
    ['03-15', 'Idul Fitri 1448 H', C],
    ['03-25', 'Wafat Yesus Kristus', C],
    ['03-26', 'Wafat Yesus Kristus', L],
    ['03-28', 'Kebangkitan Yesus Kristus (Paskah)', L],
    ['05-01', 'Hari Buruh Internasional', L],
    ['05-06', 'Kenaikan Yesus Kristus', L],
    ['05-17', 'Idul Adha 1448 H', L],
    ['05-18', 'Idul Adha 1448 H', C],
    ['05-19', 'Hari Raya Waisak 2571 BE', C],
    ['05-20', 'Hari Raya Waisak 2571 BE', L],
    ['06-01', 'Hari Lahir Pancasila', L],
    ['06-06', '1 Muharam Tahun Baru Islam 1449 H', L],
    ['08-15', 'Maulid Nabi Muhammad SAW', L],
    ['08-17', 'Proklamasi Kemerdekaan', L],
    ['12-24', 'Kelahiran Yesus Kristus', C],
    ['12-25', 'Kelahiran Yesus Kristus', L],
    ['12-26', 'Isra Mikraj Nabi Muhammad SAW 1449 H', L],
  ]),
};
