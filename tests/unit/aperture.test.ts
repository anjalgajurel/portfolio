import { describe, expect, it } from 'vitest';
import {
  BLADE_RADIUS,
  HOLE_RADIUS,
  MAX_TILT,
  RING_INNER,
  blade,
  bladePath,
  bladePoint,
  damp,
  pickAnchor,
  seam,
  tiltToward,
} from '../../lib/three/geometry';
import {
  createFrameMonitor,
  downgrade,
  fpsCeiling,
  minTier,
  selectTier,
  type Capabilities,
} from '../../lib/three/tier';

const desktop: Capabilities = {
  width: 1440,
  shortSide: 900,
  coarsePointer: false,
  reducedMotion: false,
  enable3d: false,
  saveData: false,
  webgl2: true,
  maxTextureSize: 16384,
  softwareRenderer: false,
  deviceMemory: 8,
  cores: 12,
};
const tier = (over: Partial<Capabilities>) => selectTier({ ...desktop, ...over });

describe('selectTier', () => {
  it('grades desktop hardware', () => {
    expect(tier({})).toBe('high');
    expect(tier({ deviceMemory: undefined })).toBe('high');
    expect(tier({ cores: 4 })).toBe('medium');
    expect(tier({ coarsePointer: true, width: 1024, shortSide: 768 })).toBe('medium');
  });
  it('keeps phones and weak GPUs on low, even with 3D enabled', () => {
    expect(tier({ width: 390, coarsePointer: true, shortSide: 390 })).toBe('low');
    expect(tier({ width: 844, coarsePointer: true, shortSide: 390, enable3d: true })).toBe('low');
    expect(tier({ softwareRenderer: true })).toBe('low');
    expect(tier({ deviceMemory: 2 })).toBe('low');
  });
  it('turns off without WebGL2, on save-data, and on reduced motion without the flag', () => {
    expect(tier({ webgl2: false })).toBe('off');
    expect(tier({ saveData: true, enable3d: true })).toBe('off');
    expect(tier({ reducedMotion: true })).toBe('off');
    expect(tier({ reducedMotion: true, enable3d: true })).toBe('high');
  });
});

describe('tier changes', () => {
  it('samples fps into a ceiling', () => {
    expect(fpsCeiling(Array(30).fill(16.7))).toBe('high');
    expect(fpsCeiling(Array(30).fill(24))).toBe('medium');
    expect(fpsCeiling(Array(30).fill(50))).toBe('low');
    expect(minTier('medium', 'high')).toBe('medium');
  });
  it('steps down one level at a time', () => {
    expect([downgrade('high'), downgrade('medium'), downgrade('off')]).toEqual(['medium', 'low', 'off']);
  });
  it('needs three consecutive slow frames, ignoring warmup and gaps', () => {
    const m = createFrameMonitor({ warmup: 1 });
    expect(m.push(100)).toBe(false);
    expect([m.push(40), m.push(40), m.push(16), m.push(40), m.push(40), m.push(2000)]).not.toContain(true);
    expect(m.push(40)).toBe(true);
  });
});

describe('iris geometry', () => {
  it('closes to a point and opens to the hole radius', () => {
    expect(Math.hypot(...seam(3, 0).v)).toBeCloseTo(0);
    expect(Math.hypot(...seam(3, 1).v)).toBeCloseTo(HOLE_RADIUS);
  });
  it('ends every seam on the blade rim, which the ring covers', () => {
    for (const open of [0, 0.5, 1]) expect(Math.hypot(...seam(2, open).p)).toBeCloseTo(BLADE_RADIUS);
    expect(BLADE_RADIUS).toBeGreaterThan(RING_INNER);
    expect(HOLE_RADIUS).toBeLessThan(RING_INNER);
  });
  it('gives neighbouring blades a shared seam (rotational tiling)', () => {
    const shape = blade(0.6);
    const [x, y] = bladePoint(shape, 0, 0.5);
    const right = bladePoint(shape, 1, 0.5);
    const a = Math.PI / 4;
    expect(right[0]).toBeCloseTo(x * Math.cos(a) - y * Math.sin(a));
    expect(right[1]).toBeCloseTo(x * Math.sin(a) + y * Math.cos(a));
  });
  it('keeps one path command structure so it can be animated', () => {
    const shape = (d: string) => d.replace(/[^MQAZ]/g, '');
    expect(shape(bladePath(0))).toBe('MQAQQZ');
    expect(shape(bladePath(1))).toBe('MQAQQZ');
    expect(bladePath(0)).not.toContain('NaN');
  });
});

describe('placement helpers', () => {
  const r = (top: number) => ({ left: 0, top, width: 100, height: 100 });
  it('picks the most visible anchor', () => {
    expect(pickAnchor([r(-80), r(300)], 800, 600)).toBe(1);
    expect(pickAnchor([r(900)], 800, 600)).toBe(-1);
  });
  it('caps tilt at 6 degrees and damps frame-rate independently', () => {
    expect(tiltToward(5, -5)).toEqual({ x: -MAX_TILT, y: MAX_TILT });
    expect(damp(0.12, 1000 / 60)).toBeCloseTo(0.12);
    expect(damp(0.12, 1000 / 30)).toBeCloseTo(1 - 0.88 ** 2);
  });
});
