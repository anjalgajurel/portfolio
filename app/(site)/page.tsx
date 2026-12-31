import Link from 'next/link';
import { site, timeline } from '@/content/site';
import { experiments, featuredProjects, projects, type Discipline } from '@/lib/content';
import { Aperture } from '@/components/three/Aperture';
import { Marquee } from '@/components/motion/Marquee';
import { ProjectPlate } from '@/components/media/ProjectPlate';
import { ExperimentCard } from '@/components/media/ExperimentCard';
import { Portrait } from '@/components/media/Portrait';
import { EmailLink, Section, SocialFan } from '@/components/primitives/Blocks';
import { pad, shortBio } from '@/components/primitives/copy';
import { JsonLd, personJsonLd } from '@/lib/seo';

export const metadata = { alternates: { canonical: '/' } };

const capabilities: { name: string; disciplines: Discipline[]; text: string }[] = [
  {
    name: 'Design',
    disciplines: ['design'],
    text: 'I start with type, spacing and states before anything moves. A layout has to work on a phone before it gets to be interesting.',
  },
  {
    name: 'Motion',
    disciplines: ['motion', 'graphics'],
    text: 'Movement has to explain something: where a thing came from, or what just changed. It also needs a calm version for people who ask for less of it.',
  },
  {
    name: 'Engineering',
    disciplines: ['code'],
    text: `I write the front end and what sits behind it. Since ${timeline[0].year.slice(0, 4)} my day job has been software development in Java and Play.`,
  },
];

const rotations = ['-rotate-2', 'rotate-2'];

export default function Home() {
  const enough = featuredProjects.length >= 3;
  const work = enough ? featuredProjects : projects;
  const showExperiments = projects.length < 3 && experiments.length > 0;

  return (
    <>
      <JsonLd data={personJsonLd} />

      <section id="intro" data-section="Intro" className="grid-page relative min-h-svh content-end pt-28 pb-10">
        <Aperture
          anchor="hero"
          className="pointer-events-none aspect-square w-[72vw] max-w-[34rem] justify-self-end md:col-span-5! md:col-start-8! md:row-start-1 md:w-full md:self-center"
        />
        <h1 className="display-1 relative md:col-span-9! md:col-start-1! md:row-start-1 md:self-end" data-reveal="lines">
          <span className="block">{site.name.split(' ')[0]}</span>
          <span className="block">{site.name.split(' ').slice(1).join(' ')}</span>
        </h1>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6" data-reveal="up" data-reveal-delay="900">
          <div>
            <ul className="mono-meta text-muted">
              <li>{site.role}</li>
              <li>{site.location}</li>
              <li>{site.availability.label}</li>
            </ul>
            <p className="body-lg mt-4">I build interfaces that move correctly and load fast.</p>
          </div>
          <a href="#claim" className="mono-meta tap" data-reveal="up" data-reveal-delay="1600">
            Scroll ↓
          </a>
        </div>
      </section>

      <Section id="claim" label="Position" className="wrap">
        <p className="mono-meta mb-6 text-right text-muted">01 — Position</p>
        <h2 className="font-display text-[clamp(2.6rem,9vw,9.5rem)] leading-[0.94] tracking-[-0.035em]" data-reveal="words">
          I design and build <em>interfaces</em> that move with intent — and load like they <span className="text-accent-press">mean</span> it.
        </h2>
      </Section>

      <Section id="work" label="Work" className="wrap">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="display-2" data-reveal="lines">
            {showExperiments ? 'Selected experiments' : 'Selected work'}
          </h2>
          <Aperture anchor="work" className="aspect-square w-20 shrink-0 md:w-32" />
        </div>
        {showExperiments ? (
          <ul className="flex flex-wrap gap-6" data-stagger>
            {experiments.slice(0, 5).map((e, i) => (
              <li key={e.slug}>
                <ExperimentCard experiment={e} index={i} />
              </li>
            ))}
          </ul>
        ) : (
          <ol className="space-y-20">
            {work.map((p, i) => (
              <li key={p.slug}>
                <ProjectPlate project={p} index={i} />
              </li>
            ))}
          </ol>
        )}
        <Link href="/work" className="mono-meta tap mt-10" data-magnetic data-cursor="link">
          All work →
        </Link>
      </Section>

      <Section id="capability" label="Capability" className="wrap">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
            <p className="mono-meta mb-4 text-muted">02 — Capability</p>
            <h2 className="display-2">What I do</h2>
          </div>
          <ol className="md:col-span-7 md:col-start-6">
            {capabilities.map((c, i) => {
              const proof = projects.filter((p) => p.disciplines.some((d) => c.disciplines.includes(d))).slice(0, 3);
              return (
                <li key={c.name} className="border-t border-hairline py-12 md:min-h-[50vh]" data-reveal="up">
                  <p className="mono-num text-muted">{pad(i + 1)}</p>
                  <h3 className="display-3 mt-4">{c.name}</h3>
                  <p className="body-lg mt-4">{c.text}</p>
                  {proof.length > 0 && (
                    <ul className="mono-meta mt-6 flex flex-wrap gap-x-6" aria-label={`${c.name} projects`}>
                      {proof.map((p) => (
                        <li key={p.slug}>
                          <Link href={`/work/${p.slug}`} className="tap underline underline-offset-4">
                            {p.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </Section>

      {experiments.length > 0 && (
        <Section id="playground" label="Play">
          <h2 className="display-2 wrap mb-10">Playground</h2>
          <Marquee label="Experiments">
            {experiments.slice(0, 6).map((e, i) => (
              <ExperimentCard key={e.slug} experiment={e} index={i} className={`shrink-0 ${rotations[i % 2]}`} />
            ))}
          </Marquee>
          <div className="wrap">
            <Link href="/play" className="mono-meta tap mt-6" data-cursor="link">
              All experiments →
            </Link>
          </div>
        </Section>
      )}

      <Section id="person" label="Person">
        <div className="grid-page items-center gap-y-10">
          <figure className="rotate-4 md:col-span-4! md:col-start-2!">
            <div className="border border-hairline" data-reveal="wipe">
              <Portrait variant="close" sizes="(min-width: 768px) 33vw, 90vw" />
            </div>
            <figcaption className="mono-meta mt-3 text-muted">Graduation day — Mississippi State University</figcaption>
          </figure>
          <div className="md:col-span-5! md:col-start-7!">
            <h2 className="mono-meta mb-4 text-muted">03 — Person</h2>
            <p className="text-2xl leading-[1.45]">{shortBio}</p>
            <Link href="/about" className="mono-meta tap mt-6" data-magnetic data-cursor="link">
              More about me →
            </Link>
          </div>
        </div>
      </Section>

      <Section id="contact" label="Contact" className="wrap">
        <h2 className="mono-meta mb-6 text-muted">04 — Invitation</h2>
        <p data-reveal="mask">
          <EmailLink className="font-display text-[clamp(2rem,8vw,8.5rem)] leading-none tracking-[-0.035em]" />
        </p>
        <SocialFan />
      </Section>
    </>
  );
}
