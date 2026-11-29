import type { ButtonHTMLAttributes } from 'react';
import gaya from './Tombol.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: 'biasa' | 'ikon' | 'tautan';
}

export default function Tombol({ varian = 'biasa', className, type = 'button', ...sisa }: Props) {
  const kelas = [gaya.tombol, gaya[varian], className].filter(Boolean).join(' ');
  return <button type={type} className={kelas} {...sisa} />;
}
