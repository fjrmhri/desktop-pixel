import { describe, expect, it } from 'vitest';
import { pesanPowershell } from './powershell';

describe('pesanPowershell', () => {
  it('diam bila PowerShell dibuka, izinnya ditolak, atau masih ditunggu', () => {
    for (const powershell of ['dibuka', 'dibatalkan', 'menunggu'])
      expect(pesanPowershell(200, { powershell })).toBeNull();
  });

  it('menjelaskan kegagalan', () => {
    expect(pesanPowershell(409, { powershell: 'belum-diatur' })).toContain('belum diatur');
  });

  it('meminta pembaruan bila program lama menolak POST', () => {
    expect(pesanPowershell(405, { galat: 'hanya GET' })).toContain('Perbarui');
  });

  it('menganggap jawaban asing sebagai kegagalan', () => {
    const gagal = pesanPowershell(500, { powershell: 'gagal' });
    expect(pesanPowershell(200, null)).toBe(gagal);
    expect(pesanPowershell(200, { powershell: 'toString' })).toBe(gagal);
  });
});
