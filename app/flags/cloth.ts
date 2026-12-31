// Verlet cloth pinned along its top edge to a rope. Screen coordinates, y down, z towards the viewer.
export type Cloth = { cols: number; rows: number; dx: number; dy: number; x: number; pos: Float32Array; prev: Float32Array };
export type Pointer = { x: number; y: number; vx: number; vy: number };

const COLS = 17;
const ROWS = 21;

export function createCloth(x: number, width: number, height: number, ropeY: (x: number) => number): Cloth {
  const pos = new Float32Array(COLS * ROWS * 3);
  const dx = width / (COLS - 1);
  const dy = height / (ROWS - 1);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) pos.set([x + c * dx, ropeY(x + c * dx) + r * dy, 0], (r * COLS + c) * 3);
  return { cols: COLS, rows: ROWS, dx, dy, x, pos, prev: pos.slice() };
}

/** A gust front crosses the screen every few seconds; the first one is the opening moment. */
export function windAt(x: number, time: number, width: number) {
  const phase = ((time - 0.7) % 8) * 0.75 - x / width;
  const gust = time > 0.7 && phase > 0 ? Math.exp(-phase * 2.2) * Math.min(1, phase * 7) : 0;
  return { gust, breeze: 0.24 * Math.min(1, time / 2) };
}

export function stepCloth(cloth: Cloth, dt: number, time: number, width: number, pointer: Pointer, calm: boolean, ropeY: (x: number) => number) {
  const { cols, rows, pos, prev, dx, dy } = cloth;
  const dt2 = dt * dt;
  for (let r = 1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 3;
      const x = pos[i];
      const y = pos[i + 1];
      const { gust, breeze } = windAt(x, time, width);
      const strength = (breeze + gust) * (calm ? 0.12 : 1);
      const ripple = Math.sin(x * 0.022 - time * 7 + r * 0.28) + 0.5 * Math.sin(x * 0.047 - time * 11 + r * 0.6);
      let ax = strength * 950;
      let ay = 1500 - strength * 420;
      let az = strength * ripple * 2800;

      const distance = Math.hypot(x - pointer.x, y - pointer.y);
      if (distance < 130) {
        const push = (1 - distance / 130) * (calm ? 14 : 70);
        ax += pointer.vx * push;
        ay += pointer.vy * push * 0.5;
        az -= Math.hypot(pointer.vx, pointer.vy) * push;
      }
      // A hovered flag settles flat so its picture can be read.
      if (calm) az -= pos[i + 2] * 90;

      const damping = calm ? 0.9 : 0.975;
      const next = [x + (x - prev[i]) * damping + ax * dt2, y + (y - prev[i + 1]) * damping + ay * dt2, pos[i + 2] + (pos[i + 2] - prev[i + 2]) * damping + az * dt2];
      prev[i] = x;
      prev[i + 1] = y;
      prev[i + 2] = pos[i + 2];
      pos.set(next, i);
    }
  }

  for (let c = 0; c < cols; c++) {
    const x = cloth.x + c * dx;
    pos.set([x, ropeY(x), 0], c * 3);
  }

  const link = (a: number, b: number, rest: number) => {
    const i = a * 3;
    const j = b * 3;
    const x = pos[j] - pos[i];
    const y = pos[j + 1] - pos[i + 1];
    const z = pos[j + 2] - pos[i + 2];
    const length = Math.hypot(x, y, z) || 1;
    const k = (length - rest) / length;
    const pinnedA = a < cols;
    const wa = pinnedA ? 0 : b < cols ? 1 : 0.5;
    const wb = b < cols ? 0 : pinnedA ? 1 : 0.5;
    pos[i] += x * k * wa;
    pos[i + 1] += y * k * wa;
    pos[i + 2] += z * k * wa;
    pos[j] -= x * k * wb;
    pos[j + 1] -= y * k * wb;
    pos[j + 2] -= z * k * wb;
  };

  const diagonal = Math.hypot(dx, dy);
  for (let pass = 0; pass < 8; pass++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const n = r * cols + c;
        if (c < cols - 1) link(n, n + 1, dx);
        if (r < rows - 1) link(n, n + cols, dy);
        if (r < rows - 1 && c < cols - 1) {
          link(n, n + cols + 1, diagonal);
          link(n + 1, n + cols, diagonal);
        }
      }
    }
  }
}
