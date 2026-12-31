import type { ReactNode } from 'react';
import { site } from '@/content/site';
import { PageHeader } from '@/components/primitives/Blocks';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Colophon',
  description: 'The type, stack and credits behind this site, with its accessibility statement and privacy note.',
  path: '/colophon',
});

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} data-section={title} className="grid gap-4 border-t border-hairline py-12 md:grid-cols-12">
      <h2 className="heading md:col-span-4">{title}</h2>
      <div className="prose-measure space-y-4 md:col-span-8">{children}</div>
    </section>
  );
}

export default function Colophon() {
  return (
    <>
      <PageHeader title="Colophon" />
      <div className="wrap pb-24">
        <Block id="type" title="Type">
          <p>Instrument Serif for display, Mona Sans for text and JetBrains Mono for labels. All three are under the SIL Open Font License and served from this site.</p>
        </Block>
        <Block id="stack" title="Stack">
          <p>Next.js, React and TypeScript, styled with Tailwind CSS. Case studies are MDX files compiled by Velite. Motion uses GSAP and Lenis; the aperture is drawn in SVG, with three.js where the device can take it.</p>
        </Block>
        <Block id="credits" title="Credits">
          <p>Designed and built by {site.name}. The portrait was taken on graduation day at Mississippi State University.</p>
        </Block>
        <Block id="accessibility" title="Accessibility statement">
          <p>The aim is WCAG 2.2 level AA. Text is real HTML and can be read without JavaScript, the canvas is decoration only, and the site is meant to work from a keyboard.</p>
          <p>If your system asks for reduced motion, movement is replaced with still or near-still states. No sound plays unless you switch it on.</p>
          <p>The site has not had an independent accessibility audit. If something gets in your way, please email <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a> and say which page and what you were using.</p>
        </Block>
        <Block id="privacy" title="Privacy">
          <p>This site currently has no analytics. It has no forms, accounts or advertising trackers, and it does not set tracking cookies.</p>
          <p>Display preferences you choose may be saved in your own browser. The hosting provider may keep ordinary server logs. If you send an email, I receive what you write and the address you send it from.</p>
        </Block>
      </div>
    </>
  );
}
