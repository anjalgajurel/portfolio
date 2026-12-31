'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Discipline } from '@/lib/content';
import { disciplineLabel, pad } from './copy';

export type WorkItem = {
  slug: string;
  title: string;
  year: number;
  disciplines: Discipline[];
  thumb?: string;
  plate: ReactNode;
};

type Mode = 'grid' | 'index' | null;
type Filters = { discipline: Discipline | null; year: number | null; view: Mode };
const EMPTY: Filters = { discipline: null, year: null, view: null };
const disciplines = Object.keys(disciplineLabel) as Discipline[];

function read(): Filters {
  const q = new URLSearchParams(window.location.search);
  const view = q.get('view');
  return {
    discipline: disciplines.find((d) => d === q.get('discipline')) ?? null,
    year: Number(q.get('year')) || null,
    view: view === 'grid' || view === 'index' ? view : null,
  };
}

const reduced = () => document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function WorkIndex({ items }: { items: WorkItem[] }) {
  // Server and first client render show everything; the URL is applied after mount so the page stays static.
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [wide, setWide] = useState<boolean | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const previewEl = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const flip = useRef<typeof import('gsap/Flip').Flip | null>(null);
  const flipState = useRef<ReturnType<typeof import('gsap/Flip').Flip.getState> | null>(null);

  const years = [...new Set(items.map((i) => i.year))].sort((a, b) => b - a);
  const shown = items.filter(
    (i) => (!filters.discipline || i.disciplines.includes(filters.discipline)) && (!filters.year || i.year === filters.year),
  );
  const visible = new Set(shown.map((i) => i.slug));
  const mode: Mode = filters.view ?? (wide === null ? null : wide ? 'grid' : 'index');

  useEffect(() => {
    const media = matchMedia('(min-width: 768px)');
    const sync = () => setWide(media.matches);
    const pop = () => setFilters(read());
    sync();
    pop();
    media.addEventListener('change', sync);
    window.addEventListener('popstate', pop);
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('popstate', pop);
    };
  }, []);

  const loadFlip = () => {
    if (flip.current) return;
    void Promise.all([import('gsap'), import('gsap/Flip')]).then(([{ gsap }, { Flip }]) => {
      gsap.registerPlugin(Flip);
      flip.current = Flip;
    });
  };

  const update = (patch: Partial<Filters>) => {
    const next = { ...filters, ...patch };
    if (flip.current && !reduced()) flipState.current = flip.current.getState(list.current!.querySelectorAll('[data-flip-id]'));
    setFilters(next);
    setPreview(null);
    const q = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) q.set(key, String(value));
    window.history.replaceState(null, '', q.size ? `?${q}` : window.location.pathname);
  };

  useLayoutEffect(() => {
    if (!flipState.current || !flip.current) return;
    flip.current.from(flipState.current, { duration: 0.42, ease: 'expo.inOut', targets: list.current!.querySelectorAll('[data-flip-id]') });
    flipState.current = null;
  }, [filters]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === '/') {
        e.preventDefault();
        controls.current?.querySelector('button')?.focus();
        return;
      }
      const inList = list.current!.contains(target);
      if (!inList && target !== document.body) return;
      const links = [...list.current!.querySelectorAll<HTMLElement>('a[data-work-item]')].filter((a) => a.offsetParent !== null);
      const at = links.indexOf(target);
      let next: number;
      if (e.key === 'ArrowRight' || (inList && e.key === 'ArrowDown')) next = at + 1;
      else if (e.key === 'ArrowLeft' || (inList && e.key === 'ArrowUp')) next = at < 0 ? links.length - 1 : at - 1;
      else if (inList && e.key === 'Home') next = 0;
      else if (inList && e.key === 'End') next = links.length - 1;
      else return;
      if (!links.length) return;
      e.preventDefault();
      links[Math.max(0, Math.min(links.length - 1, next))]!.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Thumbnail trails the cursor at a 0.15 lerp; it jumps straight there when motion is reduced.
  useEffect(() => {
    const el = previewEl.current;
    if (!preview || !el) return;
    let { x, y } = pointer.current;
    const k = reduced() ? 1 : 0.15;
    let frame = requestAnimationFrame(function follow() {
      x += (pointer.current.x - x) * k;
      y += (pointer.current.y - y) * k;
      el.style.transform = `translate3d(${x + 24}px, ${y - 80}px, 0)`;
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [preview]);

  const chip = (label: string, pressed: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`mono-meta tap justify-center rounded-[2px] border border-hairline-strong px-4 ${pressed ? 'bg-ink text-inverse' : ''}`}
    >
      {label}
    </button>
  );

  return (
    <div className="wrap pb-32">
      <noscript>
        <style>{'.js-only{display:none!important}'}</style>
      </noscript>
      <a href="#work-list" className="skip-link">
        Skip to projects
      </a>
      <div ref={controls} onPointerEnter={loadFlip} onFocus={loadFlip} onTouchStart={loadFlip} className="js-only mb-10 space-y-3">
        <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-2">
          {chip('All', !filters.discipline, () => update({ discipline: null }))}
          {disciplines.map((d) => chip(disciplineLabel[d], filters.discipline === d, () => update({ discipline: filters.discipline === d ? null : d })))}
        </div>
        <div className="flex flex-wrap justify-between gap-3">
          <div role="group" aria-label="Filter by year" className="flex flex-wrap gap-2">
            {chip('Any year', !filters.year, () => update({ year: null }))}
            {years.map((y) => chip(String(y), filters.year === y, () => update({ year: filters.year === y ? null : y })))}
          </div>
          <div role="group" aria-label="View" className="flex gap-2">
            {chip('Grid', mode === 'grid', () => update({ view: 'grid' }))}
            {chip('Index', mode === 'index', () => update({ view: 'index' }))}
          </div>
        </div>
        <p className="mono-meta text-muted">Keys: ← → step · Home / End jump · Enter opens · / filters</p>
      </div>

      <p aria-live="polite" className="sr-only">
        {shown.length} of {items.length} projects shown
      </p>

      <div id="work-list" ref={list} tabIndex={-1}>
        {shown.length === 0 && (
          <div className="border-y border-hairline py-16">
            <p className="display-3">No projects match those filters</p>
            <button type="button" className="mono-meta tap mt-4 underline underline-offset-4" onClick={() => update({ discipline: null, year: null })}>
              Reset filters
            </button>
          </div>
        )}

        <ul className={`grid gap-x-6 gap-y-14 md:grid-cols-2 ${mode === 'grid' ? '' : mode === 'index' ? 'hidden!' : 'max-md:hidden'}`}>
          {items.map((item) => (
            <li key={item.slug} data-flip-id={`grid-${item.slug}`} hidden={!visible.has(item.slug)}>
              {item.plate}
            </li>
          ))}
        </ul>

        <ul
          className={`border-t border-hairline-strong ${mode === 'index' ? '' : mode === 'grid' ? 'hidden' : 'md:hidden'}`}
          onPointerMove={(e) => (pointer.current = { x: e.clientX, y: e.clientY })}
          onPointerLeave={() => setPreview(null)}
        >
          {items.map((item, i) => (
            <li key={item.slug} data-flip-id={`row-${item.slug}`} hidden={!visible.has(item.slug)} className="border-b border-hairline">
              <Link
                href={`/work/${item.slug}`}
                data-work-item
                data-cursor="view"
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  pointer.current = { x: e.clientX, y: e.clientY };
                  setPreview(item.thumb ?? null);
                }}
                className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-5 hover:bg-accent-soft md:grid-cols-[4rem_1fr_18rem_4rem_2rem]"
              >
                <span className="mono-meta text-muted">{pad(i + 1)}</span>
                <span className="display-3">{item.title}</span>
                <span className="mono-meta text-muted max-md:col-start-2 max-md:row-start-2">
                  {item.disciplines.map((d) => disciplineLabel[d]).join(' · ')}
                </span>
                <span className="mono-meta text-muted max-md:col-start-3 max-md:row-start-2">{item.year}</span>
                <span aria-hidden="true" className="max-md:col-start-3 max-md:row-start-1">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {preview && (
        <div ref={previewEl} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-20 hidden aspect-[4/3] w-64 border border-hairline bg-paper-2 pointer-fine:block">
          <Image src={preview} alt="" fill sizes="256px" className="object-cover" />
        </div>
      )}
    </div>
  );
}
