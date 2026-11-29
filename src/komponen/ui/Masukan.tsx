import type { InputHTMLAttributes } from 'react';
import gaya from './Masukan.module.css';

export default function Masukan({ className, ...sisa }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={[gaya.masukan, className].filter(Boolean).join(' ')} {...sisa} />;
}
