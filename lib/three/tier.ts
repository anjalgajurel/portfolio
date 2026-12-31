// Render tier probe (spec 9.4). Capability based, no user-agent sniffing, no three.js.

export type Tier = 'high' | 'medium' | 'low' | 'off';

export type Capabilities = {
  width: number;
  /** Shorter screen side; identifies a phone held in landscape. */
  shortSide: number;
  coarsePointer: boolean;
  reducedMotion: boolean;
  enable3d: boolean;
  saveData: boolean;
  webgl2: boolean;
  maxTextureSize: number;
  softwareRenderer: boolean;
  deviceMemory?: number;
  cores?: number;
};

export function selectTier(c: Capabilities): Tier {
  if (!c.webgl2 || c.saveData || (c.reducedMotion && !c.enable3d)) return 'off';
  const phone = c.width < 768 || (c.coarsePointer && c.shortSide < 600);
  const weak =
    c.softwareRenderer ||
    c.maxTextureSize < 4096 ||
    (c.deviceMemory !== undefined && c.deviceMemory < 4) ||
    (c.cores !== undefined && c.cores <= 2);
  if (phone || weak) return 'low';
  const strong =
    !c.coarsePointer &&
    c.width >= 1024 &&
    c.maxTextureSize >= 8192 &&
    (c.deviceMemory === undefined || c.deviceMemory >= 8) &&
    (c.cores === undefined || c.cores >= 8);
  return strong ? 'high' : 'medium';
}

const ORDER: Tier[] = ['off', 'low', 'medium', 'high'];
export const minTier = (a: Tier, b: Tier): Tier => (ORDER.indexOf(a) < ORDER.indexOf(b) ? a : b);
export const downgrade = (t: Tier): Tier => (t === 'high' ? 'medium' : t === 'off' ? 'off' : 'low');
export const rendersCanvas = (t: Tier) => t === 'high' || t === 'medium';

/** Ceiling implied by the 30-frame sample taken before anything heavy is downloaded. */
export function fpsCeiling(deltas: number[]): Tier {
  if (!deltas.length) return 'high';
  const sorted = [...deltas].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)]!;
  if (median > 1000 / 30) return 'low';
  return median > 1000 / 50 ? 'medium' : 'high';
}

/** Reports true once three consecutive frames exceed the budget. */
export function createFrameMonitor({ budget = 32, streak = 3, warmup = 30, gap = 500 } = {}) {
  let slow = 0;
  let skip = warmup;
  return {
    reset() {
      slow = 0;
      skip = warmup;
    },
    push(dt: number): boolean {
      if (dt > gap) return false; // tab switch or debugger, not a slow frame
      if (skip > 0) {
        skip--;
        return false;
      }
      slow = dt > budget ? slow + 1 : 0;
      if (slow < streak) return false;
      slow = 0;
      return true;
    },
  };
}

// ---- browser side ----

export function readMotion(): { reducedMotion: boolean; enable3d: boolean } {
  const { motion, enable3d } = document.documentElement.dataset;
  const enabled = enable3d !== undefined && !['false', '0', 'off'].includes(enable3d);
  const reducedMotion =
    motion === 'reduced' || (motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  return { reducedMotion, enable3d: enabled };
}

let gpu: { webgl2: boolean; maxTextureSize: number; softwareRenderer: boolean } | undefined;

function probeGpu() {
  if (gpu) return gpu;
  gpu = { webgl2: false, maxTextureSize: 0, softwareRenderer: false };
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gpu = {
        webgl2: true,
        maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
        softwareRenderer: /swiftshader|llvmpipe|software|basic render/i.test(name),
      };
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    // no WebGL
  }
  return gpu;
}

export function probeCapabilities(): Capabilities {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const motion = readMotion();
  const saveData = nav.connection?.saveData === true || matchMedia('(prefers-reduced-data: reduce)').matches;
  const width = window.innerWidth;
  // Skip the WebGL probe entirely when the answer is already "off".
  const skipGpu = saveData || (motion.reducedMotion && !motion.enable3d);
  return {
    ...motion,
    saveData,
    width,
    shortSide: Math.min(screen.width, screen.height),
    coarsePointer: matchMedia('(pointer: coarse)').matches,
    deviceMemory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    ...(skipGpu ? { webgl2: false, maxTextureSize: 0, softwareRenderer: false } : probeGpu()),
  };
}

export function sampleFrames(count = 30): Promise<number[]> {
  return new Promise((resolve) => {
    const deltas: number[] = [];
    let last = 0;
    const tick = (now: number) => {
      if (last && now - last < 500) deltas.push(now - last);
      last = now;
      if (deltas.length >= count) resolve(deltas);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
