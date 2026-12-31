import type { ReactNode } from 'react';
import { personal, site, timeline } from '@/content/site';
import { projects } from '@/lib/content';
import { PrintButton } from '@/components/primitives/PrintButton';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'CV',
  description: 'Printable CV for Anjal Gajurel: experience, education and projects.',
  path: '/cv',
});

// Strips the site chrome so the sheet prints as a document.
const PRINT = `@page{margin:14mm}@media print{
html,body{background:#fff!important}
body *{visibility:hidden}
#cv,#cv *{visibility:visible;opacity:1!important;transform:none!important;clip-path:none!important}
#cv{position:absolute;inset:0 0 auto 0;padding:0!important;font-size:10.5pt}
header,footer,nav,.skip-link{display:none!important}}`;

const studies = /University|College$/;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 border-t border-hairline-strong pt-4">
      <h2 className="mono-meta mb-3 text-muted">{title}</h2>
      {children}
    </section>
  );
}

function Entries({ items }: { items: (typeof timeline)[number][] }) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={`${t.year}-${t.place}`} className="grid break-inside-avoid gap-1 sm:grid-cols-[9rem_1fr] print:grid-cols-[9rem_1fr]">
          <span className="mono-meta text-muted">{t.year}</span>
          <div>
            <h3 className="font-semibold">{t.place}</h3>
            <p>{t.line}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function CV() {
  const isStudy = (t: (typeof timeline)[number]) => studies.test(t.place) && !t.line.startsWith('Teaching');
  return (
    <div id="cv" data-section="CV" className="mx-auto max-w-3xl px-[var(--grid-margin)] pt-32 pb-24">
      <style>{PRINT}</style>
      <h1 className="display-2">{site.name}</h1>
      <p className="mt-2">
        {site.role} · {site.location}
      </p>
      <ul className="small mt-2 flex flex-wrap gap-x-5">
        <li>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </li>
        <li>
          <a href={site.url}>{site.url.replace('https://', '')}</a>
        </li>
        {site.socials.map((s) => (
          <li key={s.href}>
            <a href={s.href} rel="noopener">
              {s.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <PrintButton />
      </div>

      <Block title="Experience">
        <Entries items={timeline.filter((t) => !isStudy(t))} />
      </Block>
      <Block title="Education">
        <Entries items={timeline.filter(isStudy)} />
      </Block>
      {projects.length > 0 && (
        <Block title="Projects">
          <ul className="space-y-3">
            {projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <h3 className="font-semibold">
                  {p.title} <span className="small font-normal text-muted">{p.year}</span>
                </h3>
                <p>{p.summary}</p>
                <p className="small text-muted">{p.stack.join(', ')}</p>
              </li>
            ))}
          </ul>
        </Block>
      )}
      <Block title="Interests">
        <p>{personal.interests.join(', ')}</p>
      </Block>
    </div>
  );
}
