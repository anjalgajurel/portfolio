'use client';

import { useEffect, useRef } from 'react';
import { expoOut, formatMetric, parseMetric } from '@/lib/motion/pure';
import { isMotionEnabled } from '@/lib/motion/store';

const DURATION_MS = 900;

export function Metric({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const metric = parseMetric(value);
    const text = el?.firstChild; // mutate React's own text node so later renders still apply
    if (!el || !text || !metric || !isMotionEnabled()) return;
    // Already on screen: the final value has been read, so leave it.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / DURATION_MS));
        text.nodeValue = t < 1 ? formatMetric(metric, metric.number * expoOut(t)) : value;
        if (t < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      text.nodeValue = value;
    };
  }, [value]);

  return (
    <div>
      <span ref={ref} className="mono-num block">
        {value}
      </span>
      <span className="mono-meta mt-2 block text-muted">{label}</span>
    </div>
  );
}
