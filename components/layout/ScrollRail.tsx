'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { clamp, nextHeaderState, type HeaderState } from '@/lib/motion/pure';

type Section = { id: string; label: string };

// Desktop section index built from [data-section]. Plain hash links, so jumping is native.
export function ScrollRail() {
  const pathname = usePathname();
  const [sections, setSections] = useState<Section[]>([]);
  const [current, setCurrent] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let elements: HTMLElement[] = [];
    let state: HeaderState = { hidden: false, compact: false, y: window.scrollY };
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      if (progress.current) progress.current.style.transform = `scaleY(${ratio})`;
      let index = 0;
      elements.forEach((el, i) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.4) index = i;
      });
      setCurrent(index);
      state = nextHeaderState(state, window.scrollY);
      setCollapsed(state.hidden);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    const collect = () => {
      elements = Array.from(document.querySelectorAll<HTMLElement>('#main [data-section]'));
      setSections(
        elements.map((el, i) => {
          el.id ||= `section-${i + 1}`;
          return { id: el.id, label: el.dataset.section ?? '' };
        }),
      );
      schedule();
    };

    collect();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  if (sections.length < 2) return null;

  return (
    <nav
      aria-label="Page sections"
      className="scroll-rail fixed top-1/2 left-0 z-10 hidden -translate-y-1/2 flex-col items-center lg:flex"
      data-collapsed={collapsed}
    >
      <ol className="relative flex flex-col">
        <span aria-hidden="true" className="absolute inset-y-0 left-1 w-px bg-hairline">
          <span ref={progress} className="block h-full origin-top scale-y-0 bg-ink" />
        </span>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="rail-link relative flex size-11 items-center pl-1"
              aria-current={i === current ? 'location' : undefined}
            >
              <span aria-hidden="true" className={`h-px ${i === current ? 'w-4 bg-accent' : 'w-2 bg-ink'}`} />
              <span className="rail-label mono-meta pointer-events-none absolute left-7 bg-paper px-1 whitespace-nowrap">
                {s.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
      <span aria-hidden="true" className="rail-current mono-meta mt-4 text-muted">
        {sections[current]?.label}
      </span>
    </nav>
  );
}
