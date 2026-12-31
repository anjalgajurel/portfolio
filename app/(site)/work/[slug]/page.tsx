import Link from 'next/link';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { getProject, nextProject, projects } from '@/lib/content';
import { MediaFrame } from '@/components/media/MediaFrame';
import { Metric } from '@/components/motion/Metric';
import { Mdx } from '@/components/primitives/Mdx';
import { disciplineLabel, pad } from '@/components/primitives/copy';
import { JsonLd, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.seoDescription,
    path: `/work/${project.slug}`,
    discipline: project.disciplines.map((d) => disciplineLabel[d]).join(' · '),
  });
}

const external = (href: string, label: string) => (
  <a href={href} rel="noopener" aria-label={`${label} (external site)`} className="tap underline underline-offset-4">
    {label} ↗
  </a>
);

export default async function CaseStudy({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = nextProject(project.slug);
  const position = projects.indexOf(next);

  const meta: [string, React.ReactNode][] = [
    ['Role', project.role],
    ['Year', project.year],
    ['Team', project.team?.join(', ')],
    ['Timeline', project.timeline],
    ['Stack', project.stack.join(', ')],
    ['Live', project.liveUrl && external(project.liveUrl, 'Visit site')],
    ['Source', project.repoUrl && external(project.repoUrl, 'Repository')],
  ];

  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.seoDescription,
          url: `${site.url}/work/${project.slug}`,
          image: `${site.url}${project.cover.video ? project.cover.poster ?? '' : project.cover.src}`,
          dateCreated: String(project.year),
          keywords: project.stack.join(', '),
          author: { '@type': 'Person', name: site.name, url: site.url },
        }}
      />

      <section id="overview" data-section="Overview" className="wrap pt-32">
        <h1 className="display-1 max-w-[12ch]" data-reveal="lines">
          {project.title}
        </h1>
        <p className="body-lg mt-6">{project.summary}</p>
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-hairline pt-6 md:grid-cols-4">
          {meta.map(
            ([label, value]) =>
              value && (
                <div key={label}>
                  <dt className="mono-meta text-muted">{label}</dt>
                  <dd className="small mt-1">{value}</dd>
                </div>
              ),
          )}
        </dl>
        <MediaFrame {...project.cover} priority />
      </section>

      {!!project.metrics?.length && (
        <section id="outcome" data-section="Outcome" aria-label="Outcome" className="wrap">
          <div className="grid gap-8 border-y border-hairline py-10 sm:grid-cols-3">
            {project.metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} />
            ))}
          </div>
        </section>
      )}

      <section id="story" data-section="Story" className="wrap py-12">
        <Mdx code={project.body} />
      </section>

      {next.slug !== project.slug && (
        <section id="next" data-section="Next" className="border-t border-hairline">
          <Link href={`/work/${next.slug}`} data-cursor="view" className="wrap group block py-20">
            <span className="mono-meta flex justify-between text-muted">
              <span>Next project</span>
              <span>
                {pad(position + 1)} / {pad(projects.length)}
              </span>
            </span>
            <span className="mt-4 block font-display text-[10vw] leading-[0.95] tracking-[-0.035em] group-hover:italic">{next.title}</span>
          </Link>
        </section>
      )}
    </article>
  );
}
