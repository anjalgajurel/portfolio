import Image from 'next/image';
import Link from 'next/link';
import type { Experiment } from '@/lib/content';
import { ShaderTile } from './ShaderTile';

export function ExperimentCard({
  experiment,
  index,
  className = '',
  heading: Heading = 'h3',
}: {
  experiment: Experiment;
  index: number;
  className?: string;
  heading?: 'h2' | 'h3';
}) {
  const { cover, type, href, title, summary, year } = experiment;
  const src = cover?.video ? cover.poster : cover?.src;
  const external = href?.startsWith('http');
  const body = (
    <>
      <span className="relative block min-h-0 flex-1 overflow-hidden bg-paper-2">
        {type === 'shader' ? (
          <ShaderTile seed={index * 1.7} className="h-full w-full" />
        ) : src ? (
          <Image src={src} alt={cover!.alt} fill sizes="320px" className="object-cover" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
            <path d="M0 100L100 0M0 50L50 0M50 100L100 50" stroke="var(--color-hairline-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </span>
      <span className="mono-meta mt-3 flex justify-between text-muted">
        <span>{type}</span>
        <span>{year}</span>
      </span>
      <Heading className="heading mt-1">
        {title}
        {external ? ' ↗' : ''}
      </Heading>
      <span className="small mt-1 block text-muted">{summary}</span>
    </>
  );
  const shell = `flex h-[420px] w-[320px] max-w-full flex-col border border-hairline bg-paper p-3 ${className}`;
  if (!href) return <div className={shell}>{body}</div>;
  return external ? (
    <a href={href} rel="noopener" data-cursor="link" className={shell}>
      {body}
      <span className="sr-only">(external site)</span>
    </a>
  ) : (
    <Link href={href} data-cursor="view" className={shell}>
      {body}
    </Link>
  );
}
