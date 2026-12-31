// One clock for DOM and canvas. GSAP and Lenis are loaded on demand to stay out of the first-load chunk.
import type LenisType from 'lenis';

export type MotionLibs = {
  gsap: typeof import('gsap').gsap;
  SplitText: typeof import('gsap/SplitText').SplitText;
  Lenis: typeof LenisType;
};

let libs: MotionLibs | null = null;
let loading: Promise<MotionLibs> | null = null;

export const getMotionLibs = () => libs;

const INPUTS = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;

// On touch devices the libraries wait for the first input, to protect the mobile script budget.
const whenNeeded = () =>
  window.matchMedia('(pointer: coarse)').matches
    ? new Promise<void>((resolve) => {
        const go = () => {
          INPUTS.forEach((e) => window.removeEventListener(e, go));
          resolve();
        };
        INPUTS.forEach((e) => window.addEventListener(e, go, { passive: true }));
      })
    : Promise.resolve();

export function loadMotion(): Promise<MotionLibs> {
  loading ??= whenNeeded().then(() => Promise.all([import('gsap'), import('gsap/SplitText'), import('lenis')])).then(
    ([{ gsap }, { SplitText }, { default: Lenis }]) => {
      gsap.registerPlugin(SplitText);
      libs = { gsap, SplitText, Lenis };
      return libs;
    },
    (error) => {
      loading = null; // allow a retry on the next navigation
      throw error;
    },
  );
  return loading;
}

/** Subscribe to the shared ticker. Returns an unsubscribe function, safe to call before GSAP has loaded. */
export function addTick(tick: (time: number, deltaMs: number) => void): () => void {
  let cancelled = false;
  let remove = () => {};
  loadMotion()
    .then(({ gsap }) => {
      if (cancelled) return;
      gsap.ticker.add(tick);
      remove = () => gsap.ticker.remove(tick);
    })
    .catch(() => {});
  return () => {
    cancelled = true;
    remove();
  };
}

export function createSmoothScroll({ gsap, Lenis }: MotionLibs) {
  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    allowNestedScroll: true,
  });
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return {
    lenis,
    destroy() {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    },
  };
}
