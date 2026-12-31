'use client';

import { tick } from '@/lib/motion/audio';

/** Adds the (opt-in only) tick to the footer mark hover. */
export function FooterMark({ children }: { children: React.ReactNode }) {
  return <div onPointerEnter={tick}>{children}</div>;
}
