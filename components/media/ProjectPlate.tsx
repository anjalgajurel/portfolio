import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/lib/content';
import { disciplineLabel, pad } from '@/components/primitives/copy';

export function ProjectPlate({
  project,
  index,
  heading: Heading = 'h3',
  compact = false,
}: {
  project: Project;
  index: number;
  heading?: 'h2' | 'h3';
  compact?: boolean;
}) {
  const { cover } = project;
  const src = cover.video ? cover.poster : cover.src;
  return (
    <Link href={`/work/${project.slug}`} data-cursor="view" data-work-item className="group block">
      <span className="mono-meta flex justify-between gap-4 py-2 text-muted">
        <span>{pad(index + 1)}</span>
        <span>{project.disciplines.map((d) => disciplineLabel[d]).join(' · ')}</span>
      </span>
      <span
        className={`relative block overflow-hidden border border-hairline bg-paper-2 ${compact ? 'aspect-[4/3]' : 'aspect-[4/5] md:aspect-video'}`}
        data-reveal="wipe"
        data-skew={compact ? undefined : ''}
      >
        {src && (
          <Image
            src={src}
            alt={cover.alt}
            fill
            sizes={compact ? '(min-width: 768px) 45vw, 90vw' : '(min-width: 1560px) 1400px, 90vw'}
            className="object-cover"
            data-media-plane={compact ? undefined : ''}
          />
        )}
      </span>
      <span className="mt-3 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <span>
          <Heading className="display-3 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transform-none">
            {project.title}
          </Heading>
          <span className="mono-meta mt-1 block opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
            View case ↗
          </span>
        </span>
        <span className="small max-w-[38ch] text-muted md:text-right">{project.summary}</span>
      </span>
    </Link>
  );
}
