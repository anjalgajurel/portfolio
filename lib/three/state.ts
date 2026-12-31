// One openAmount for every iris on the page, so SVG and canvas stay in step.
import { expoOut } from './geometry';
import { readMotion } from './tier';

const CLOSE_MS = 420;
const OPEN_MS = 480;

type Tween = { from: number; to: number; start: number; ms: number };
let tween: Tween = { from: 1, to: 1, start: 0, ms: 0 };
const listeners = new Set<() => void>();

export function openAmount(now = performance.now()): number {
  const { from, to, start, ms } = tween;
  if (!ms) return to;
  return from + (to - from) * expoOut((now - start) / ms);
}

export const isSettled = (now = performance.now()) => now - tween.start >= tween.ms;

export function setOpen(to: 0 | 1) {
  // Reduced motion: the aperture stays open and MOTION crossfades the page instead.
  const reduced = readMotion().reducedMotion;
  const now = performance.now();
  tween = reduced
    ? { from: 1, to: 1, start: now, ms: 0 }
    : { from: openAmount(now), to, start: now, ms: to ? OPEN_MS : CLOSE_MS };
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

if (typeof window !== 'undefined') {
  window.addEventListener('aperture:close', () => setOpen(0));
  window.addEventListener('aperture:open', () => setOpen(1));
  window.addEventListener('motion:change', () => {
    if (readMotion().reducedMotion) setOpen(1);
  });
}
