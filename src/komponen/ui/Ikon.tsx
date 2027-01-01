import {
  Activity,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  Database,
  Ellipsis,
  Eye,
  EyeOff,
  Image as Gambar,
  LayoutGrid,
  ListTodo,
  Lock,
  LockOpen,
  Maximize,
  Minimize,
  Minus,
  Music,
  Pause,
  Play,
  RefreshCw,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  SquareTerminal,
  StickyNote,
  Target,
  Timer,
  Volume2,
  X,
} from 'lucide-react';

const IKON = {
  acak: Shuffle,
  atas: ArrowUp,
  bawah: ArrowDown,
  berikut: SkipForward,
  cache: Database,
  catatan: StickyNote,
  centang: Check,
  ciutkan: ChevronDown,
  fokus: Target,
  jam: Clock,
  jeda: Pause,
  kalender: Calendar,
  kanan: ChevronRight,
  keluarLayarPenuh: Minimize,
  kiri: ChevronLeft,
  komputer: Activity,
  kunci: Lock,
  kunciBuka: LockOpen,
  latar: Gambar,
  layarPenuh: Maximize,
  mata: Eye,
  mataTutup: EyeOff,
  menu: Ellipsis,
  muatUlang: RefreshCw,
  musik: Music,
  pengaturan: Settings,
  putar: Play,
  rapikan: LayoutGrid,
  sebelum: SkipBack,
  strip: Minus,
  terminal: SquareTerminal,
  timer: Timer,
  tugas: ListTodo,
  tutup: X,
  volume: Volume2,
};

export type NamaIkon = keyof typeof IKON;

interface Props {
  nama: NamaIkon;
  ukuran?: number;
}

export default function Ikon({ nama, ukuran = 16 }: Props) {
  const Bentuk = IKON[nama];
  return <Bentuk size={ukuran} strokeWidth={1.5} aria-hidden="true" style={{ flex: 'none' }} />;
}
