export function tanggalLokal(d: Date): string {
  const t = d.getFullYear();
  const b = String(d.getMonth() + 1).padStart(2, '0');
  const h = String(d.getDate()).padStart(2, '0');
  return `${t}-${b}-${h}`;
}
