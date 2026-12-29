import type { InputHTMLAttributes } from 'react';
import gaya from './Rentang.module.css';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> {
  nilai: number;
  min?: number;
  max: number;
}

/** Slider bergaya piksel dengan bagian terisi berwarna aksen. */
export default function Rentang({ nilai, min = 0, max, className, style, ...sisa }: Props) {
  const isi = max > min ? ((nilai - min) / (max - min)) * 100 : 0;
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={nilai}
      className={[gaya.rentang, className].filter(Boolean).join(' ')}
      style={{ ...style, '--terisi': `${isi}%` } as React.CSSProperties}
      {...sisa}
    />
  );
}
