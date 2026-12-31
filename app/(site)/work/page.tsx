import { projects } from '@/lib/content';
import { ProjectPlate } from '@/components/media/ProjectPlate';
import { PageHeader } from '@/components/primitives/Blocks';
import { WorkIndex } from '@/components/primitives/WorkIndex';
import { pad } from '@/components/primitives/copy';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Work',
  description: 'Projects by Anjal Gajurel in design, motion, graphics and code. Filter by discipline or year and open any one as a case study.',
  path: '/work',
});

export default function WorkPage() {
  const years = projects.map((p) => p.year);
  const range = years.length ? [...new Set([Math.min(...years), Math.max(...years)])].join('–') : '';

  return (
    <section id="index" data-section="Index">
      <PageHeader title="Work" meta={[`${pad(projects.length)} project${projects.length === 1 ? '' : 's'}`, range].filter(Boolean).join(' · ')} />
      <h2 className="sr-only">Projects</h2>
      <WorkIndex
        items={projects.map((p, i) => ({
          slug: p.slug,
          title: p.title,
          year: p.year,
          disciplines: p.disciplines,
          thumb: p.cover.video ? p.cover.poster : p.cover.src,
          plate: <ProjectPlate project={p} index={i} compact />,
        }))}
      />
    </section>
  );
}
