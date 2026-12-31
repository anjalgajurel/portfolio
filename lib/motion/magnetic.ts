// data-magnetic: uses the CSS `translate` property so it never fights GSAP transforms.
import { magneticOffset } from './pure';

export function attachMagnetic(): () => void {
  if (!window.matchMedia('(pointer: fine)').matches) return () => {};
  const offsets = new Map<HTMLElement, { x: number; y: number }>();
  const pointer = { x: 0, y: 0 };
  let frame = 0;

  const update = () => {
    frame = 0;
    for (const el of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
      const prev = offsets.get(el) ?? { x: 0, y: 0 };
      const box = el.getBoundingClientRect();
      const next = magneticOffset(pointer, {
        left: box.left - prev.x,
        top: box.top - prev.y,
        width: box.width,
        height: box.height,
      });
      if (next.x === prev.x && next.y === prev.y) continue;
      offsets.set(el, next);
      el.style.translate = next.x || next.y ? `${next.x.toFixed(2)}px ${next.y.toFixed(2)}px` : '';
    }
  };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    frame ||= requestAnimationFrame(update);
  };
  const reset = () => {
    for (const el of offsets.keys()) el.style.translate = '';
    offsets.clear();
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', reset);
    reset();
  };
}
