import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Not found' };

// A static closed iris: no canvas on this page.
export default function NotFound() {
  return (
    <section id="not-found" data-section="404" className="wrap flex min-h-svh flex-col items-start justify-center gap-8 py-28">
      <svg aria-hidden="true" viewBox="-100 -100 200 200" className="w-56 max-w-full">
        <circle r="96" fill="var(--color-ink-2)" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0 0L96 0" transform={`rotate(${i * 45})`} stroke="#6d6c68" strokeWidth="1" />
        ))}
        <circle r="96" fill="none" stroke="var(--color-accent)" strokeWidth="2" />
      </svg>
      <h1 className="display-2" data-reveal="lines">
        Nothing here
      </h1>
      <p className="mono-meta">ERR_404 — nothing framed here</p>
      <nav aria-label="Ways back">
        <ul className="flex gap-6">
          {[
            ['Home', '/'],
            ['Work', '/work'],
            ['Contact', '/contact'],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href!} className="mono-meta tap underline underline-offset-4" data-magnetic data-cursor="link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
