import { create } from 'zustand';
import type { Pose } from '@/tipe';

interface StorePomodoro {
  overridePose: Pose | null;
  setOverridePose: (pose: Pose | null) => void;
}

export const usePomodoro = create<StorePomodoro>((set) => ({
  overridePose: null,
  setOverridePose: (overridePose) => set({ overridePose }),
}));
