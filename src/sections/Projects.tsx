import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { MaskHeading, Wipe } from '@/components/motion';

type Project = { name: string; line: string; detail: string; cover: string; inset?: string; href?: string };

const projects: Project[] = [
  { name: 'Huddle', line: 'A social app and a shared customer inbox in one.', detail: 'Go, PostgreSQL, React. Product, design and engineering, built with AI coding agents.', cover: '/media/huddle/cover.webp', inset: '/media/huddle/phone-page.webp', href: 'https://activehuddle.com' },
  { name: 'Staywell', line: 'A short-term rental marketplace prototype.', detail: 'Guest, host and admin flows, running end to end with Stripe in test mode. Built with AI coding agents.', cover: '/media/staywell/cover.webp' },
  { name: 'Doody Duty', line: 'Prices up front for a yard cleanup service.', detail: 'One request form and no JavaScript. Design, copy and front end, with AI assistance.', cover: '/media/doody-duty/cover.webp', inset: '/media/doody-duty/phone-top.webp', href: 'https://doody-duty.pages.dev' },
  { name: 'GoodDog', line: 'Browser games played with a points balance.', detail: 'FastAPI and PostgreSQL, with game results worked out on the server. Solo developer.', cover: '/media/gooddog/rounds.webp' },
];

function Panel({ project, progress }: { project: Project; progress?: MotionValue<number> }) {
  const fallback = useTransform(() => 0.5);
  const back = useTransform(progress ?? fallback, [0, 1], progress ? [-60, 60] : [0, 0]);
  const front = useTransform(progress ?? fallback, [0, 1], progress ? [160, -160] : [0, 0]);

  return (
    <article className={`flex w-full shrink-0 flex-col gap-6 ${progress ? 'md:w-[68vw]' : 'mx-auto max-w-6xl'}`}>
      <div className="relative">
        <Wipe className="aspect-[16/10] rounded-lg bg-white/5 md:aspect-auto md:h-[56vh]">
          <motion.img style={{ x: back }} src={project.cover} alt={`${project.name} screenshot`} loading="lazy" className="size-full origin-top scale-[1.12] object-cover object-top" />
        </Wipe>
        {project.inset && (
          <motion.img
            style={{ x: front }}
            src={project.inset}
            alt=""
            loading="lazy"
            className="absolute -bottom-8 right-6 hidden h-[62%] max-w-[32%] rounded-2xl border border-white/20 object-cover object-top shadow-2xl shadow-black md:block"
          />
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-[auto_1fr] md:gap-12">
        <h3 className="display text-[clamp(2.5rem,5vw,5rem)]">{project.name}</h3>
        <div className="max-w-md md:pt-1">
          <p className="text-lg">{project.line}</p>
          <p className="mt-1 text-sm text-muted">{project.detail}</p>
          {project.href && (
            <a href={project.href} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-accent underline underline-offset-4">
              Visit {project.name}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function Pinned() {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (p) => -p * distance);

  useLayoutEffect(() => {
    const measure = () => setDistance(Math.max(0, track.current!.scrollWidth - innerWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(track.current!);
    addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      removeEventListener('resize', measure);
    };
  }, []);

  // Tabbing to a link inside an off-screen panel scrolls the page to that panel.
  const reveal = (target: HTMLElement) => {
    const panel = target.closest('article');
    if (!panel || !distance) return;
    const top = section.current!.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + Math.min(distance, Math.max(0, panel.offsetLeft - innerWidth * 0.05)) });
  };

  return (
    <div ref={section} style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-clip">
        <motion.div ref={track} style={{ x }} onFocus={(e) => reveal(e.target)} className="flex w-max gap-[6vw] px-[5vw] pt-16">
          {projects.map((p) => (
            <Panel key={p.name} project={p} progress={scrollYProgress} />
          ))}
        </motion.div>
        <motion.div aria-hidden="true" className="mx-[5vw] mt-10 h-px origin-left bg-accent" style={{ scaleX: scrollYProgress }} />
      </div>
    </div>
  );
}

export function Projects() {
  const still = useReducedMotion();
  const [wide, setWide] = useState(() => matchMedia('(min-width: 768px)').matches);
  useLayoutEffect(() => {
    const query = matchMedia('(min-width: 768px)');
    const update = () => setWide(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return (
    <section id="projects" className="pt-24">
      <MaskHeading className="px-[5vw] text-[clamp(3rem,7vw,7rem)]">Four things I built this year</MaskHeading>
      {wide && !still ? (
        <Pinned />
      ) : (
        <div className="mt-12 flex flex-col gap-16 px-[5vw]">
          {projects.map((p) => (
            <Panel key={p.name} project={p} />
          ))}
        </div>
      )}
    </section>
  );
}
