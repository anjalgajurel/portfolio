// DOM-free helpers shared by the motion layer. Unit tested in tests/unit.

export type MotionPreference = 'full' | 'reduced' | null;

/** An explicit in-site choice wins; otherwise the OS setting decides. */
export function resolveMotion(stored: MotionPreference, systemReduced: boolean): boolean {
  if (stored) return stored === 'full';
  return !systemReduced;
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Per-item delay such that the whole sequence never exceeds `cap`. */
export function cappedStagger(count: number, base: number, cap = 0.9): number {
  if (count < 2) return 0;
  return Math.min(base, cap / (count - 1));
}

/** Scroll velocity (px per frame) to plate skew in degrees. */
export const skewFromVelocity = (velocity: number) => clamp(velocity * 0.02, -1.5, 1.5);

/** Translate toward the pointer, at most `max` px, when within `radius` of the element's box. */
export function magneticOffset(
  pointer: { x: number; y: number },
  rect: { left: number; top: number; width: number; height: number },
  radius = 80,
  max = 6,
): { x: number; y: number } {
  const dx = pointer.x - (rect.left + rect.width / 2);
  const dy = pointer.y - (rect.top + rect.height / 2);
  const gapX = Math.max(Math.abs(dx) - rect.width / 2, 0);
  const gapY = Math.max(Math.abs(dy) - rect.height / 2, 0);
  const distance = Math.hypot(gapX, gapY);
  if (distance >= radius) return { x: 0, y: 0 };
  const pull = 1 - distance / radius;
  return {
    x: clamp((dx / (rect.width / 2 + radius)) * max * 2, -max, max) * pull,
    y: clamp((dy / (rect.height / 2 + radius)) * max * 2, -max, max) * pull,
  };
}

export type ClickInfo = {
  href: string | null;
  current: string;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  target?: string | null;
  download?: boolean;
  rel?: string | null;
};

/** Returns the internal path to transition to, or null when the browser should behave natively. */
export function transitionTarget(c: ClickInfo): string | null {
  if (c.defaultPrevented || c.button !== 0) return null;
  if (c.metaKey || c.ctrlKey || c.shiftKey || c.altKey) return null;
  if (!c.href || c.href.startsWith('#') || c.download) return null;
  if (c.target && c.target !== '_self') return null;
  if (c.rel?.split(/\s+/).includes('external')) return null;
  const from = new URL(c.current);
  const to = new URL(c.href, from);
  if (to.origin !== from.origin) return null;
  // Same page (hash or filter params): leave it to the browser / next/link.
  if (to.pathname === from.pathname) return null;
  // Files and API routes are not app pages.
  if (to.pathname.startsWith('/api/') || /\.[a-z0-9]+$/i.test(to.pathname)) return null;
  return to.pathname + to.search + to.hash;
}

export type Metric = { prefix: string; number: number; suffix: string; decimals: number; grouped: boolean };

/** Null unless the string holds exactly one number that can be counted up to. */
export function parseMetric(value: string): Metric | null {
  const match = /^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\D*)$/.exec(value);
  if (!match) return null;
  const [, prefix = '', int = '', frac = '', suffix = ''] = match;
  return {
    prefix,
    number: Number(int.replace(/,/g, '') + frac),
    suffix,
    decimals: frac ? frac.length - 1 : 0,
    grouped: int.includes(','),
  };
}

export function formatMetric(m: Metric, n: number): string {
  const body = n.toLocaleString('en-US', {
    minimumFractionDigits: m.decimals,
    maximumFractionDigits: m.decimals,
    useGrouping: m.grouped,
  });
  return m.prefix + body + m.suffix;
}

export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export type HeaderState = { hidden: boolean; compact: boolean; y: number };

export function nextHeaderState(prev: HeaderState, y: number, threshold = 6): HeaderState {
  const compact = y > 64;
  if (y <= 64) return { hidden: false, compact, y };
  const delta = y - prev.y;
  // Accumulate small movements by keeping the old reference point.
  if (Math.abs(delta) < threshold) return { ...prev, compact };
  return { hidden: delta > 0, compact, y };
}

/** Whether a pending reveal should play now. */
export function shouldReveal(top: number, viewport: number, atEnd: boolean): boolean {
  return top < viewport * 0.9 || (atEnd && top < viewport);
}

export function formatLocalTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(date);
}

/** Keep a looping scroll position inside [0, loop). */
export function wrapOffset(position: number, loop: number): number {
  if (loop <= 0) return position;
  return ((position % loop) + loop) % loop;
}
