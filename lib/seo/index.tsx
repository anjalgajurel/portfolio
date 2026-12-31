import type { Metadata } from 'next';
import { site, timeline } from '@/content/site';

export function pageMetadata({
  title,
  description,
  path,
  discipline,
}: {
  title: string;
  description: string;
  path: string;
  discipline?: string;
}): Metadata {
  const query = new URLSearchParams({ title, ...(discipline ? { discipline } : {}) });
  const image = `/api/og?${query}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site.name, title, description, url: path, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: site.role,
  address: { '@type': 'PostalAddress', addressLocality: 'Euless', addressRegion: 'TX', addressCountry: 'US' },
  worksFor: { '@type': 'Organization', name: timeline[0].place },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Mississippi State University' },
  sameAs: site.socials.map((s) => s.href),
};

export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  );
}
