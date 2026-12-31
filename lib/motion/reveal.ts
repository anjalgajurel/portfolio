// Applies data-reveal / data-stagger. Start states are only ever set here, so content is visible without JS.
import { cappedStagger, shouldReveal } from './pure';
import type { MotionLibs } from './ticker';

type Pending = { el: HTMLElement; run: () => void };

// Elements that have played once never replay (scroll-up, motion toggle, effect re-runs).
const played = new WeakSet<Element>();
const INTERACTIVE = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * `libs` null means reduced motion (opacity only, no GSAP).
 * `keepVisible` leaves anything already on screen alone (late boot: it has been seen).
 */
export function scanReveals(root: ParentNode, libs: MotionLibs | null, keepVisible: boolean): () => void {
  const pending: Pending[] = [];
  const restores: (() => void)[] = [];
  const ctx = libs?.gsap.context(() => {});

  const skip = (el: Element) => {
    if (played.has(el)) return true;
    const rect = el.getBoundingClientRect();
    return rect.bottom <= 0 || (keepVisible && rect.top < window.innerHeight);
  };

  const fade = (el: HTMLElement, targets: HTMLElement[], delay: number) => {
    for (const t of targets) t.style.opacity = '0';
    const restore = () => {
      for (const t of targets) {
        t.style.removeProperty('opacity');
        t.style.removeProperty('transition');
      }
    };
    restores.push(restore);
    pending.push({
      el,
      run: () => {
        void el.offsetHeight; // commit the hidden state so the transition runs
        for (const t of targets) {
          t.style.transition = `opacity 200ms linear ${delay}ms`;
          t.style.opacity = '1';
        }
      },
    });
  };

  for (const el of root.querySelectorAll<HTMLElement>('[data-reveal]')) {
    if (skip(el)) continue;
    const delay = Number(el.dataset.revealDelay ?? 0) || 0;
    if (!libs || !ctx) {
      fade(el, [el], delay);
      continue;
    }
    const { gsap, SplitText } = libs;
    let kind = el.dataset.reveal ?? 'up';
    // Splitting hides fragments from assistive tech, which would break links inside.
    if ((kind === 'lines' || kind === 'words') && el.querySelector(INTERACTIVE)) kind = 'up';
    const d = delay / 1000;

    if (kind === 'lines' || kind === 'words') {
      ctx.add(() => gsap.set(el, { opacity: 0 }));
      pending.push({
        el,
        run: () =>
          ctx.add(() => {
            const isLines = kind === 'lines';
            // aria-label is only valid on namable roles; elsewhere the split text stays readable as is.
            const split = SplitText.create(el, {
              type: isLines ? 'lines' : 'words',
              mask: isLines ? 'lines' : 'words',
              aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
            });
            const parts = isLines ? split.lines : split.words;
            gsap.set(el, { opacity: 1 });
            gsap.from(parts, {
              yPercent: 110,
              duration: 0.9,
              delay: d,
              ease: 'expo.out',
              stagger: cappedStagger(parts.length, isLines ? 0.018 : 0.04),
              onComplete: () => {
                split.revert(); // restore the original DOM so resizes reflow natively
                gsap.set(el, { clearProps: 'opacity' });
              },
            });
          }),
      });
    } else {
      const clip = kind === 'mask' ? 'inset(0% 0% 100% 0%)' : kind === 'wipe' ? 'inset(0% 100% 0% 0%)' : null;
      ctx.add(() => gsap.set(el, clip ? { clipPath: clip } : { opacity: 0, y: 24 }));
      pending.push({
        el,
        run: () =>
          ctx.add(() => {
            gsap.to(el, {
              ...(clip ? { clipPath: 'inset(0% 0% 0% 0%)' } : { opacity: 1, y: 0 }),
              duration: clip ? 1.1 : 0.9,
              ease: clip ? 'expo.inOut' : 'expo.out',
              delay: d,
              willChange: clip ? 'clip-path' : 'transform, opacity',
              clearProps: clip ? 'clipPath,willChange' : 'opacity,transform,willChange',
            });
          }),
      });
    }
  }

  for (const parent of root.querySelectorAll<HTMLElement>('[data-stagger]')) {
    if (skip(parent)) continue;
    const children = Array.from(parent.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute('data-reveal'),
    );
    if (!children.length) continue;
    if (!libs || !ctx) {
      fade(parent, children, 0);
      continue;
    }
    const { gsap } = libs;
    ctx.add(() => gsap.set(children, { opacity: 0, y: 24 }));
    pending.push({
      el: parent,
      run: () =>
        ctx.add(() => {
          gsap.to(children, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'expo.out',
            stagger: cappedStagger(children.length, 0.06),
            clearProps: 'opacity,transform',
          });
        }),
    });
  }

  let frame = 0;
  const play = (item: Pending) => {
    played.add(item.el);
    item.run();
  };
  const check = () => {
    frame = 0;
    const vh = window.innerHeight;
    const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
    for (let i = pending.length - 1; i >= 0; i--) {
      const item = pending[i]!;
      if (shouldReveal(item.el.getBoundingClientRect().top, vh, atEnd)) {
        pending.splice(i, 1);
        play(item);
      }
    }
  };
  const schedule = () => {
    if (pending.length && !frame) frame = requestAnimationFrame(check);
  };
  // Keyboard users must never land on an invisible control.
  const onFocus = (e: FocusEvent) => {
    for (let i = pending.length - 1; i >= 0; i--) {
      const item = pending[i]!;
      if (e.target instanceof Node && item.el.contains(e.target)) {
        pending.splice(i, 1);
        play(item);
      }
    }
  };
  const revealAll = () => pending.splice(0).forEach(play);

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('beforeprint', revealAll);
  document.addEventListener('focusin', onFocus);
  const resize = new ResizeObserver(schedule);
  resize.observe(document.body);
  check();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('beforeprint', revealAll);
    document.removeEventListener('focusin', onFocus);
    resize.disconnect();
    ctx?.revert();
    restores.forEach((r) => r());
  };
}
