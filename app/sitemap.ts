import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { projects } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/work', '/about', '/play', '/contact', '/colophon', '/cv'];
  return [...paths, ...projects.filter((p) => !p.draft).map((p) => `/work/${p.slug}`)].map((path) => ({ url: `${site.url}${path}` }));
}
