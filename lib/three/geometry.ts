// Pure iris geometry, shared by the SVG (server) and the 3D mesh. No three.js imports here.
// Units: ring outer radius = 1. Math coordinates (y up).

export const BLADES = 8;
export const BLADE_RADIUS = 0.84; // tucks under the ring
export const RING_INNER = 0.775;
export const HOLE_RADIUS = 0.52; // aperture circumradius when fully open
/** SVG viewBox half-size in hundredths of a unit; leaves room for the contact shadow. */
export const VIEW = 110;

const STEP = (Math.PI * 2) / BLADES;
const SEAM_BULGE = 0.15;
const EDGE_ROUND = 1.045;
const CLOSED_TWIST = -0.95;

export type Pt = [number, number];

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const expoOut = (t: number) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.pow(2, -10 * t));

const polar = (r: number, a: number): Pt => [r * Math.cos(a), r * Math.sin(a)];
const lerp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => lerp2(lerp2(a, c, t), lerp2(c, b, t), t);

/** The curved joint leaving hole vertex i: an extension of the previous octagon side. */
export function seam(i: number, open: number) {
  const o = clamp(open, 0, 1);
  const r = HOLE_RADIUS * o;
  const theta = i * STEP + STEP / 2 + (1 - o) * CLOSED_TWIST;
  const v = polar(r, theta);
  const dir = polar(1, theta + Math.PI / 2 - STEP / 2);
  const vd = v[0] * dir[0] + v[1] * dir[1];
  const len = -vd + Math.sqrt(vd * vd + BLADE_RADIUS ** 2 - r * r);
  const p: Pt = [v[0] + dir[0] * len, v[1] + dir[1] * len];
  const mid = lerp2(v, p, 0.5);
  const c: Pt = [mid[0] + dir[1] * SEAM_BULGE * len, mid[1] - dir[0] * SEAM_BULGE * len];
  return { v, c, p, len, theta };
}

/** Outline of blade 0; the other blades are exact rotations by 45 degrees. */
export function blade(open: number) {
  const a = seam(0, open);
  const b = seam(1, open);
  const edge = polar(HOLE_RADIUS * clamp(open, 0, 1) * EDGE_ROUND, a.theta + STEP / 2);
  return { a, b, edge };
}

/** Coons patch over the blade: u runs across (seam to seam), t runs from hole edge to rim. */
export function bladePoint(shape: ReturnType<typeof blade>, u: number, t: number): Pt {
  const { a, b, edge } = shape;
  const left = quad(a.v, a.c, a.p, t);
  const right = quad(b.v, b.c, b.p, t);
  const base = lerp2(left, right, u);
  const inner = quad(a.v, edge, b.v, u);
  const innerChord = lerp2(a.v, b.v, u);
  const a0 = Math.atan2(a.p[1], a.p[0]);
  const outer = polar(BLADE_RADIUS, a0 + STEP * u);
  const outerChord = lerp2(a.p, b.p, u);
  return [
    base[0] + (1 - t) * (inner[0] - innerChord[0]) + t * (outer[0] - outerChord[0]),
    base[1] + (1 - t) * (inner[1] - innerChord[1]) + t * (outer[1] - outerChord[1]),
  ];
}

const f = (n: number) => {
  const v = Math.round(n * 1000) / 10;
  return Object.is(v, -0) ? 0 : v;
};
const xy = (p: Pt) => `${f(p[0])} ${f(-p[1])}`;
const R = f(BLADE_RADIUS);

/** SVG path for blade 0. Command structure is constant so it can be interpolated. */
export function bladePath(open: number): string {
  const { a, b, edge } = blade(open);
  return `M${xy(a.v)}Q${xy(a.c)} ${xy(a.p)}A${R} ${R} 0 0 0 ${xy(b.p)}Q${xy(b.c)} ${xy(b.v)}Q${xy(edge)} ${xy(a.v)}Z`;
}

/** SVG path for the accent lip on blade 0's hole edge. */
export function lipPath(open: number): string {
  const { a, b, edge } = blade(open);
  return `M${xy(a.v)}Q${xy(edge)} ${xy(b.v)}`;
}

export type Rect = { left: number; top: number; width: number; height: number };

export function visibleArea(r: Rect, vw: number, vh: number): number {
  const w = Math.min(vw, r.left + r.width) - Math.max(0, r.left);
  const h = Math.min(vh, r.top + r.height) - Math.max(0, r.top);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Index of the anchor showing the most area, or -1 when none is on screen. */
export function pickAnchor(rects: Rect[], vw: number, vh: number): number {
  let best = -1;
  let area = 0;
  rects.forEach((r, i) => {
    const a = visibleArea(r, vw, vh);
    if (a > area) {
      area = a;
      best = i;
    }
  });
  return best;
}

export const MAX_TILT = (6 * Math.PI) / 180;

/** Pointer offset from the object (viewport fractions) to X/Y rotation, capped at 6 degrees. */
export function tiltToward(dx: number, dy: number): { x: number; y: number } {
  return {
    x: clamp(dy * 2, -1, 1) * MAX_TILT,
    y: clamp(dx * 2, -1, 1) * MAX_TILT,
  };
}

/** Frame-rate independent form of "move `factor` of the way each 60Hz frame". */
export const damp = (factor: number, dtMs: number) => 1 - Math.pow(1 - factor, dtMs / (1000 / 60));
