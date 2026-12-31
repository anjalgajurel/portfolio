// data-skew: plates lean with scroll velocity, on the shared ticker.
import { skewFromVelocity } from './pure';
import type { MotionLibs } from './ticker';

export function attachSkew({ gsap }: MotionLibs, velocity: () => number): () => void {
  const visible = new Set<HTMLElement>();
  const setters = new WeakMap<HTMLElement, (v: number) => void>();
  let current = 0;

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      if (entry.isIntersecting) visible.add(el);
      else {
        visible.delete(el);
        el.style.removeProperty('will-change');
      }
    }
  });
  const observe = () => document.querySelectorAll('[data-skew]').forEach((el) => io.observe(el));
  observe();
  // Pages swap under us on navigation and filtering.
  let queued = 0;
  const mo = new MutationObserver(() => {
    queued ||= window.setTimeout(() => {
      queued = 0;
      for (const el of visible) if (!el.isConnected) visible.delete(el);
      observe();
    }, 100);
  });
  mo.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });

  const tick = (_time: number, delta: number) => {
    const target = skewFromVelocity(velocity());
    if (!target && !current) return;
    // Frame-rate independent lerp; settles in about 300ms.
    current += (target - current) * (1 - Math.pow(0.85, delta / 16.7));
    if (!target && Math.abs(current) < 0.01) current = 0;
    for (const el of visible) {
      let set = setters.get(el);
      if (!set) {
        set = gsap.quickSetter(el, 'skewY', 'deg') as (v: number) => void;
        setters.set(el, set);
      }
      el.style.willChange = current ? 'transform' : '';
      set(current);
    }
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    clearTimeout(queued);
    io.disconnect();
    mo.disconnect();
    for (const el of visible) gsap.set(el, { clearProps: 'transform,willChange' });
  };
}
