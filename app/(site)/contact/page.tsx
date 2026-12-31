import { site } from '@/content/site';
import { EmailLink, PageHeader, SocialFan } from '@/components/primitives/Blocks';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Email Anjal Gajurel, or find him on GitHub and LinkedIn.',
  path: '/contact',
});

export default function Contact() {
  // Widened: the literal type of the empty string would otherwise rule the link out.
  const calendar: string = site.calendarUrl;
  return (
    <section id="contact" data-section="Contact" className="pb-32">
      <PageHeader title="Contact" meta={site.location} />
      <div className="wrap">
        <p className="body-lg mb-8">Email is the quickest way to reach me.</p>
        <EmailLink />
        {calendar && (
          <p className="mt-6">
            <a href={calendar} rel="noopener" aria-label="Book a time (external site)" className="mono-meta tap">
              Book a time ↗
            </a>
          </p>
        )}
        <SocialFan />
      </div>
    </section>
  );
}
