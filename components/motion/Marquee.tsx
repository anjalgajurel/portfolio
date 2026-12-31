'use client';

import { useEffect, useRef, useState } from 'react';
import { wrapOffset } from '@/lib/motion/pure';
import { useHydrated, useMotionEnabled } from '@/lib/motion/store';
import { addTick } from '@/lib/motion/ticker';

const SPEED = 40; // px per second

export function Marquee({ children, label }: { children: React.ReactNode; label: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const clone = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const hydrated = useHydrated();
  const motion = useMotionEnabled();
  const auto = hydrated && motion;
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    paused.current = stopped;
  }, [stopped]);

  // Arrow keys step one card; drag scrubs. Both work with and without auto scroll.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const card = track.current?.firstElementChild;
      if (!card) return;
      e.preventDefault();
      const step = card.getBoundingClientRect().width + 24;
      el.scrollBy({ left: e.key === 'ArrowRight' ? step : -step, behavior: motion ? 'smooth' : 'auto' });
    };

    let from: { x: number; left: number } | null = null;
    const onDown = (e: PointerEvent) => {
      // Touch already scrolls natively.
      if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, left: el.scrollLeft };
    };
    const onMove = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      if (Math.abs(dx) > 5) el.dataset.dragging = 'true';
      if (el.dataset.dragging) el.scrollLeft = from.left - dx;
    };
    const onUp = () => {
      from = null;
      // Cleared after the click that follows a drag has been swallowed.
      window.setTimeout(() => delete el.dataset.dragging, 0);
    };
    const onClick = (e: MouseEvent) => {
      if (el.dataset.dragging) e.preventDefault();
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();

    el.addEventListener('keydown', onKey);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('click', onClick, true);
    el.addEventListener('dragstart', onDragStart);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('click', onClick, true);
      el.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [motion]);

  useEffect(() => {
    const el = scroller.current;
    if (!auto || !el) return;
    let visible = false;
    let hovered = false;
    let position = el.scrollLeft;
    let written = el.scrollLeft;
    let speed = SPEED;
    let pointerX: number | null = null;
    let push = 0;

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    io.observe(el);
    const enter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovered = true;
    };
    const leave = () => {
      hovered = false;
      pointerX = null;
    };
    const move = (e: PointerEvent) => {
      // Pointer velocity carries on briefly after the pointer leaves.
      if (pointerX !== null) push = Math.max(-240, Math.min(240, (pointerX - e.clientX) * 8));
      pointerX = e.clientX;
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointermove', move);

    const remove = addTick((_time, delta) => {
      if (!visible) return;
      // Someone else moved it (swipe, drag, keys): follow them.
      if (Math.abs(el.scrollLeft - written) > 1) position = el.scrollLeft;
      const held = paused.current || hovered || el.contains(document.activeElement);
      push *= Math.pow(0.9, delta / 16.7);
      const target = held ? 0 : SPEED + push;
      speed = held ? 0 : speed + (target - speed) * Math.min(1, delta / 200);
      if (!speed) {
        position = written = el.scrollLeft;
        return;
      }
      const loop = (clone.current?.offsetLeft ?? 0) - (track.current?.offsetLeft ?? 0);
      position = wrapOffset(position + (speed * delta) / 1000, loop);
      el.scrollLeft = position;
      written = el.scrollLeft;
    });

    return () => {
      remove();
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointermove', move);
    };
  }, [auto]);

  return (
    <div>
      <div
        ref={scroller}
        role="group"
        aria-label={label}
        tabIndex={0}
        className="marquee-scroller py-4"
        data-auto={auto}
        data-cursor="drag"
        data-lenis-prevent-touch
      >
        <div className="flex w-max gap-6">
          <div ref={track} className="flex gap-6">
            {children}
          </div>
          {auto && (
            // Visual repeat for the loop only.
            <div ref={clone} className="flex gap-6" aria-hidden="true" inert>
              {children}
            </div>
          )}
        </div>
      </div>
      {auto && (
        <button type="button" className="tap mono-meta cursor-pointer" onClick={() => setStopped((s) => !s)}>
          {stopped ? 'Play' : 'Pause'}
          <span className="sr-only"> {label}</span>
        </button>
      )}
    </div>
  );
}
