import type { ModePomodoro, Pose } from '@/tipe';

export interface MasukanPose {
  berjalan: boolean;
  mode: ModePomodoro;
  override: Pose | null;
}

export function tentukanPose({ berjalan, mode, override }: MasukanPose): Pose {
  if (override) return override;
  if (berjalan && mode !== 'fokus') return 'istirahat';
  return 'kerja';
}
