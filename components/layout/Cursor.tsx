'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

type State = 'default' | 'link' | 'view' | 'drag';

// Sits on top of the native cursor (never replaces it), follows with no trailing.
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  const set = (state: State) => {
    if (ref.current) ref.current.dataset.state = state;
    if (label.current) label.current.textContent = state === 'view' ? 'VIEW' : state === 'drag' ? '↔' : '';
  };

  useEffect(() => set('default'), [pathname]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      el.hidden = false;
      el.style.translate = `${e.clientX}px ${e.clientY}px`;
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest('[data-cursor], a[href], button') : null;
      set(target ? ((target.getAttribute('data-cursor') as State | null) ?? 'link') : 'default');
    };
    const hide = () => {
      el.hidden = true;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="cursor" data-state="default" hidden>
      <span ref={label} />
    </div>
  );
}
