import { experiments } from '@/lib/content';
import { ExperimentCard } from '@/components/media/ExperimentCard';
import { ShaderTile } from '@/components/media/ShaderTile';
import { PageHeader } from '@/components/primitives/Blocks';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Play',
  description: 'Experiments by Anjal Gajurel: shaders, motion tests, graphics studies and small tools.',
  path: '/play',
});

export default function Play() {
  return (
    <section id="experiments" data-section="Experiments">
      <PageHeader title="Play" meta="Shaders · Motion · Graphics · Tools" />
      <div className="wrap pb-32">
        {experiments.length > 0 ? (
          <ul className="columns-[320px] gap-6">
            {experiments.map((e, i) => (
              <li key={e.slug} className="mb-6 break-inside-avoid">
                <ExperimentCard experiment={e} index={i} heading="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <figure className="max-w-xl">
            <ShaderTile className="aspect-[4/3] w-full border border-hairline" />
            <figcaption className="mt-3">
              <h2 className="heading">Fragment shader study</h2>
              <p className="small text-muted">A few sine fields on one triangle, in raw WebGL. It holds still when motion is reduced.</p>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
