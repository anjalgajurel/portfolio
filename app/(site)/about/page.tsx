import Link from 'next/link';
import { personal, site, timeline } from '@/content/site';
import { Portrait } from '@/components/media/Portrait';
import { EmailLink, PageHeader, Section, SocialFan } from '@/components/primitives/Blocks';
import { availabilityDate, longBio } from '@/components/primitives/copy';
import { JsonLd, pageMetadata, personJsonLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About',
  description: 'Anjal Gajurel is a creative developer in Euless, TX, born and raised in Nepal. Background, capabilities, timeline and CV.',
  path: '/about',
});

const capabilities = [
  ['Design', 'Type, layout, interface states, responsive behaviour'],
  ['Motion', 'Entrances, transitions, scroll behaviour, reduced-motion versions'],
  ['Graphics', 'Vector drawing, shaders, real-time canvas work'],
  ['Engineering', 'Front-end and application development, accessibility, performance'],
];

export default function About() {
  return (
    <>
      <JsonLd data={personJsonLd} />
      <PageHeader title="About" meta={`${site.role} · ${site.location}`} />

      <Section id="bio" label="Bio" className="pt-0!">
        <div className="grid-page gap-y-10">
          <figure className="md:col-span-4! md:self-start">
            <div className="border border-hairline" data-reveal="wipe">
              <Portrait sizes="(min-width: 768px) 33vw, 90vw" />
            </div>
            <figcaption className="mono-meta mt-3 text-muted">Graduation day — Mississippi State University</figcaption>
          </figure>
          <div className="space-y-5 md:col-span-6! md:col-start-6!">
            {longBio.map((paragraph) => (
              <p key={paragraph} className="prose-measure">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Section>

      <Section id="capabilities" label="Capabilities" className="wrap">
        <h2 className="display-2 mb-10">Capabilities</h2>
        <table className="w-full border-t border-hairline-strong text-left">
          <tbody>
            {capabilities.map(([name, detail]) => (
              <tr key={name} className="border-b border-hairline">
                <th scope="row" className="heading w-2/5 py-5 pr-4 text-left align-top font-normal">
                  {name}
                </th>
                <td className="py-5">{detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="timeline" label="Timeline" className="wrap">
        <h2 className="display-2 mb-10">Timeline</h2>
        <ol className="border-t border-hairline-strong">
          {timeline.map((t) => (
            <li key={`${t.year}-${t.place}`} className="grid gap-2 border-b border-hairline py-5 md:grid-cols-12">
              <span className="mono-meta text-muted md:col-span-2">{t.year}</span>
              <h3 className="heading md:col-span-4">{t.place}</h3>
              <p className="md:col-span-6">{t.line}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          {personal.origin} Off the clock: {personal.interests.join(', ')}.
        </p>
        <Link href={site.cvPath} className="mono-meta tap mt-6 border border-ink px-5" data-magnetic data-cursor="link">
          View and print CV →
        </Link>
      </Section>

      <Section id="availability" label="Availability" className="wrap">
        <h2 className="display-2 mb-6">Availability</h2>
        <p className="body-lg mb-10">
          {site.availability.label}, as of <time dateTime={availabilityDate.iso}>{availabilityDate.label}</time>.
        </p>
        <EmailLink />
        <SocialFan />
      </Section>
    </>
  );
}
