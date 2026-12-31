'use client';

import { useEffect, useRef } from 'react';
import { bladePath, lipPath } from '@/lib/three/geometry';
import { isSettled, openAmount, setOpen, subscribe } from '@/lib/three/state';
import { readMotion } from '@/lib/three/tier';

// Drives the SVG blades for aperture:close/open, and the footer's hover easter egg.
export function ApertureControl({ footer }: { footer?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const blades = host.querySelectorAll<SVGPathElement>('.iris-blade');
    const lips = host.querySelectorAll<SVGPathElement>('.iris-lip');
    let frame = 0;
    let shown = 1;

    const draw = () => {
      const now = performance.now();
      const open = openAmount(now);
      if (open !== shown) {
        shown = open;
        const d = bladePath(open);
        const lip = lipPath(open);
        // A running boot animation would mask the attribute.
        for (const el of [...blades, ...lips]) el.style.animation = 'none';
        blades.forEach((el) => el.setAttribute('d', d));
        lips.forEach((el) => el.setAttribute('d', lip));
      }
      if (!isSettled(now)) frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const unsubscribe = subscribe(update);
    update();

    let timer = 0;
    const blink = () => {
      if (readMotion().reducedMotion || timer) return;
      setOpen(0);
      timer = window.setTimeout(() => {
        setOpen(1);
        timer = 0;
      }, 300);
    };
    if (footer) host.addEventListener('pointerenter', blink);

    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      host.removeEventListener('pointerenter', blink);
      if (timer) {
        clearTimeout(timer);
        setOpen(1);
      }
    };
  }, [footer]);

  return <span ref={ref} hidden />;
}
