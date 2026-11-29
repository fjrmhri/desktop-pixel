'use client';

import { useState } from 'react';
import { bacaDebug, type ParamDebug } from '@/logika/debug';

export function useDebug(): ParamDebug {
  const [debug] = useState<ParamDebug>(() => bacaDebug(window.location.search));
  return debug;
}
