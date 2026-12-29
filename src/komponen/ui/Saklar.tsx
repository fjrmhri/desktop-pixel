import gaya from './Saklar.module.css';

interface Props {
  label: string;
  nilai: boolean;
  onUbah: (v: boolean) => void;
}

export default function Saklar({ label, nilai, onUbah }: Props) {
  return (
    <label className={gaya.saklar}>
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={nilai}
        onChange={(e) => onUbah(e.target.checked)}
      />
    </label>
  );
}
