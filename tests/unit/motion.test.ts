import { describe, expect, it } from 'vitest';
import {
  cappedStagger,
  formatLocalTime,
  formatMetric,
  magneticOffset,
  nextHeaderState,
  parseMetric,
  resolveMotion,
  shouldReveal,
  skewFromVelocity,
  transitionTarget,
  wrapOffset,
  type ClickInfo,
} from '../../lib/motion/pure';

const click = (over: Partial<ClickInfo> = {}): ClickInfo => ({
  href: '/work',
  current: 'https://example.com/about',
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
  ...over,
});

describe('transitionTarget', () => {
  it('intercepts plain internal clicks, keeping query and hash', () => {
    expect(transitionTarget(click())).toBe('/work');
    expect(transitionTarget(click({ href: 'https://example.com/work?d=code#top' }))).toBe('/work?d=code#top');
  });

  it.each<Partial<ClickInfo>>([
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
    { defaultPrevented: true },
    { target: '_blank' },
    { download: true },
    { rel: 'noopener external' },
    { href: '#section' },
    { href: '/about#cv' },
    { href: '/about?x=1' },
    { href: 'https://github.com/x' },
    { href: 'mailto:hello@example.com' },
    { href: '/resume.pdf' },
    { href: '/api/og' },
    { href: null },
  ])('leaves %o to the browser', (over) => {
    expect(transitionTarget(click(over))).toBeNull();
  });
});

describe('motion math', () => {
  it('lets an explicit choice override the system setting', () => {
    expect(resolveMotion(null, true)).toBe(false);
    expect(resolveMotion(null, false)).toBe(true);
    expect(resolveMotion('full', true)).toBe(true);
    expect(resolveMotion('reduced', false)).toBe(false);
  });

  it('caps a stagger sequence at 900ms', () => {
    expect(cappedStagger(5, 0.06)).toBe(0.06);
    expect(cappedStagger(100, 0.06) * 99).toBeCloseTo(0.9);
    expect(cappedStagger(1, 0.06)).toBe(0);
  });

  it('clamps skew to 1.5 degrees', () => {
    expect(skewFromVelocity(10)).toBeCloseTo(0.2);
    expect(skewFromVelocity(500)).toBe(1.5);
    expect(skewFromVelocity(-500)).toBe(-1.5);
  });

  it('pulls at most 6px, and only within 80px', () => {
    const rect = { left: 0, top: 0, width: 100, height: 44 };
    expect(magneticOffset({ x: 400, y: 22 }, rect)).toEqual({ x: 0, y: 0 });
    const near = magneticOffset({ x: 101, y: 22 }, rect);
    expect(near.x).toBeGreaterThan(0);
    expect(near.x).toBeLessThanOrEqual(6);
    expect(near.y).toBe(0);
  });

  it('reveals near the viewport bottom, or anything visible at the end of the page', () => {
    expect(shouldReveal(500, 1000, false)).toBe(true);
    expect(shouldReveal(950, 1000, false)).toBe(false);
    expect(shouldReveal(950, 1000, true)).toBe(true);
  });

  it('wraps a loop offset', () => {
    expect(wrapOffset(105, 100)).toBe(5);
    expect(wrapOffset(-5, 100)).toBe(95);
    expect(wrapOffset(7, 0)).toBe(7);
  });
});

describe('header', () => {
  const at = (y: number) => ({ hidden: false, compact: true, y });
  it('hides going down, returns going up, always shows at the top', () => {
    expect(nextHeaderState(at(200), 260).hidden).toBe(true);
    expect(nextHeaderState({ ...at(260), hidden: true }, 230).hidden).toBe(false);
    expect(nextHeaderState({ ...at(260), hidden: true }, 10).hidden).toBe(false);
  });
  it('accumulates small movements', () => {
    expect(nextHeaderState(at(200), 203).y).toBe(200);
  });
});

describe('formatting', () => {
  it('parses single-number metrics and formats them back', () => {
    for (const value of ['12', '1.4s', '98%', '$12,500+', '< 200 ms']) {
      const metric = parseMetric(value)!;
      expect(formatMetric(metric, metric.number)).toBe(value);
    }
  });

  it('rejects values that cannot be counted', () => {
    expect(parseMetric('24/7')).toBeNull();
    expect(parseMetric('2023–2026')).toBeNull();
    expect(parseMetric('None')).toBeNull();
  });

  it('formats time in the given zone', () => {
    expect(formatLocalTime(new Date('2026-12-31T20:32:00Z'), 'America/Chicago')).toBe('14:32 CST');
  });
});
