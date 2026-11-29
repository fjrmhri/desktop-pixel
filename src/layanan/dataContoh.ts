import { tanggalLokal } from '@/logika/tanggal';
import { useAgenda } from '@/penyimpanan/agenda';
import { useCatatan } from '@/penyimpanan/catatan';
import { useMeta } from '@/penyimpanan/meta';
import { useTugas } from '@/penyimpanan/tugas';

export function isiDataContohJikaPerlu() {
  const meta = useMeta.getState();
  if (meta.sudahDiisiContoh) return;

  const sekarang = Date.now();
  useTugas.setState({
    daftar: [
      { id: crypto.randomUUID(), teks: 'Rapikan meja kerja', selesai: true, dibuat: sekarang },
      {
        id: crypto.randomUUID(),
        teks: 'Siapkan materi presentasi',
        selesai: false,
        dibuat: sekarang + 1,
      },
      { id: crypto.randomUUID(), teks: 'Olahraga 15 menit', selesai: false, dibuat: sekarang + 2 },
    ],
  });

  const tanggal = tanggalLokal(new Date(sekarang));
  const agenda = useAgenda.getState();
  agenda.tambah({ tanggal, jam: '09:00', judul: 'Rapat tim', warna: 'biru' });
  agenda.tambah({ tanggal, jam: '13:30', judul: 'Kerjakan proyek', warna: 'merah' });
  agenda.tambah({ tanggal, jam: '19:30', judul: 'Kelas daring', warna: 'hijau' });

  const catatan = useCatatan.getState();
  catatan.tambah('Jangan lupa:\n- beli makanan Oyen\n- cadangkan file kerja', 'kuning');
  catatan.tambah('Ide: geser dan atur widget sesukamu, semuanya tersimpan otomatis!', 'pink');

  meta.tandaiContoh();
}
