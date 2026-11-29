import { describe, expect, it } from 'vitest';
import type { ModePomodoro, Pose } from '@/tipe';
import { tentukanPose } from './pose';

describe('tentukanPose', () => {
  const mode: ModePomodoro[] = ['fokus', 'istirahat', 'panjang'];
  const override: (Pose | null)[] = [null, 'kerja', 'istirahat'];

  for (const berjalan of [true, false]) {
    for (const m of mode) {
      for (const o of override) {
        const harapan: Pose = o ?? (berjalan && m !== 'fokus' ? 'istirahat' : 'kerja');
        it(`berjalan=${berjalan} mode=${m} override=${o} -> ${harapan}`, () => {
          expect(tentukanPose({ berjalan, mode: m, override: o })).toBe(harapan);
        });
      }
    }
  }
});
