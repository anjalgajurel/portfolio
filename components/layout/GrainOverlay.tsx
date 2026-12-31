'use client';

import { useGrain, useHydrated } from '@/lib/motion/store';

export function GrainOverlay() {
  const on = useGrain();
  const hydrated = useHydrated();
  return hydrated && on ? <div aria-hidden="true" className="grain" /> : null;
}
