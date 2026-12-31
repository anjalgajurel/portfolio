import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import type { ComponentProps, ComponentType, ReactNode } from 'react';
import { MediaFrame, type FrameProps } from '@/components/media/MediaFrame';
import { Metric } from '@/components/motion/Metric';

function Chapter({ title, align = 'wide', children }: { title: string; align?: 'full' | 'wide' | 'offset'; children: ReactNode }) {
  const column = { full: 'md:col-span-12', wide: 'md:col-span-8 md:col-start-5', offset: 'md:col-span-6 md:col-start-6' }[align];
  return (
    <section className="chapter my-16 grid gap-x-6 md:grid-cols-12">
      <h2 className={`heading mb-4 before:mono-meta before:mb-2 before:block before:text-muted before:content-[counter(chapter,decimal-leading-zero)] [counter-increment:chapter] md:col-span-4 md:col-start-1 md:row-start-1 md:self-start ${align === 'full' ? '' : 'md:sticky md:top-24'}`}>
        {title}
      </h2>
      <div className={`min-w-0 ${column} ${align === 'full' ? '' : 'md:row-start-1'}`}>{children}</div>
    </section>
  );
}

const PullQuote = ({ children }: { children: ReactNode }) => (
  <blockquote className="display-3 my-12 border-l border-accent pl-6" data-reveal="up">
    {children}
  </blockquote>
);

const AnnotationList = ({ items }: { items: string[] }) => (
  <ol className="my-6 border-t border-hairline">
    {items.map((item, i) => (
      <li key={item} className="small flex gap-4 border-b border-hairline py-3">
        <span className="mono-meta text-muted">{String(i + 1).padStart(2, '0')}</span>
        {item}
      </li>
    ))}
  </ol>
);

// Two colours only: comments are dimmed, everything else is inverse text.
function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const comment = /^(py|python|sh|bash|yaml|yml|toml|rb)$/.test(lang ?? '') ? /(#.*$)/ : /((?<!:)\/\/.*$|\/\*.*?\*\/)/;
  return (
    <figure className="my-6">
      {lang && <figcaption className="mono-meta mb-2 text-muted">{lang}</figcaption>}
      <pre className="overflow-x-auto bg-ink-2 p-4 font-mono text-[0.8125rem] leading-6 text-inverse" tabIndex={0}>
        <code>
          {code.split('\n').map((line, i) => (
            <Fragment key={i}>
              {line.split(comment).map((part, j) => (
                <span key={j} className={j % 2 ? 'text-inverse/60' : undefined}>
                  {part}
                </span>
              ))}
              {'\n'}
            </Fragment>
          ))}
        </code>
      </pre>
    </figure>
  );
}

const MetricRow = ({ items }: { items: { label: string; value: string }[] }) => (
  <div className="my-8 grid gap-6 border-y border-hairline py-6 sm:grid-cols-3">
    {items.map((m) => (
      <Metric key={m.label} {...m} />
    ))}
  </div>
);

const TwoUp = ({ children }: { children: ReactNode }) => <div className="grid items-start gap-x-6 sm:grid-cols-2">{children}</div>;
const FullBleed = ({ children }: { children: ReactNode }) => <div className="mx-[calc(var(--grid-margin)*-1)]">{children}</div>;
const Spacer = () => <div aria-hidden="true" className="h-16 md:h-24" />;

// The allowlist. MDX throws on any other component, which fails the static build.
const components = {
  Chapter,
  MediaFrame,
  Figure: (props: FrameProps) => <MediaFrame {...props} />,
  PullQuote,
  AnnotationList,
  CodeBlock,
  MetricRow,
  TwoUp,
  FullBleed,
  Spacer,
  h2: (props: ComponentProps<'h2'>) => <h2 {...props} className="display-3 mt-20 mb-6" />,
  h3: (props: ComponentProps<'h3'>) => <h3 {...props} className="heading mt-8 mb-3" />,
  p: (props: ComponentProps<'p'>) => <p {...props} className="prose-measure my-4" />,
  ul: (props: ComponentProps<'ul'>) => <ul {...props} className="prose-measure my-4 list-disc space-y-2 pl-5" />,
  ol: (props: ComponentProps<'ol'>) => <ol {...props} className="prose-measure my-4 list-decimal space-y-2 pl-5" />,
  a: (props: ComponentProps<'a'>) => <a {...props} className="underline decoration-accent underline-offset-4" />,
};

type Content = ComponentType<{ components: Record<string, unknown> }>;

export function Mdx({ code }: { code: string }) {
  // Velite emits a function body compiled from our own repository content.
  const { default: Body } = new Function(code)({ Fragment, jsx, jsxs }) as { default: Content };
  return (
    <div className="[counter-reset:chapter]">
      <Body components={components} />
    </div>
  );
}
