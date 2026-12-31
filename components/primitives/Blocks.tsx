import type { ReactNode } from 'react';
import { site } from '@/content/site';

export function Section({ id, label, className = '', children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} data-section={label} className={`py-24 md:py-32 ${className}`}>
      {children}
    </section>
  );
}

export function PageHeader({ title, meta, children }: { title: string; meta?: string; children?: ReactNode }) {
  return (
    <div className="wrap pt-32 pb-12">
      {meta && <p className="mono-meta mb-4 text-muted">{meta}</p>}
      <h1 className="display-1" data-reveal="lines">
        {title}
      </h1>
      {children}
    </div>
  );
}

export function EmailLink({ className = 'display-2' }: { className?: string }) {
  return (
    <a
      href={`mailto:${site.email}`}
      data-cursor="link"
      className={`${className} inline-block max-w-full bg-linear-to-r from-current to-current bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-2 [overflow-wrap:anywhere] transition-[background-size] duration-500 hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px]`}
    >
      {site.email}
    </a>
  );
}

const tilt = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2'];

export function SocialFan() {
  return (
    <ul className="mt-10 flex flex-wrap gap-3" data-stagger>
      {site.socials.slice(0, 5).map((s, i) => (
        <li key={s.href}>
          <a
            href={s.href}
            rel="noopener me"
            aria-label={`${s.label} (external site)`}
            data-magnetic
            data-cursor="link"
            className={`flex h-32 w-40 flex-col justify-between border border-hairline-strong bg-paper p-4 transition-transform duration-200 ${tilt[i]} hover:rotate-0 focus-visible:rotate-0`}
          >
            <span className="mono-meta text-muted">↗</span>
            <span className="heading">{s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
