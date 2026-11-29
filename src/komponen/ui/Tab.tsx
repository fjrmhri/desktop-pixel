import gaya from './Tab.module.css';

interface Pilihan<T extends string> {
  id: T;
  label: string;
}

interface Props<T extends string> {
  pilihan: Pilihan<T>[];
  aktif: T;
  onPilih: (id: T) => void;
  nonaktif?: boolean;
  label: string;
}

export default function Tab<T extends string>({
  pilihan,
  aktif,
  onPilih,
  nonaktif,
  label,
}: Props<T>) {
  return (
    <div className={gaya.daftar} role="tablist" aria-label={label}>
      {pilihan.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={p.id === aktif}
          disabled={nonaktif}
          className={p.id === aktif ? `${gaya.tab} ${gaya.aktif}` : gaya.tab}
          onClick={() => onPilih(p.id)}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
