import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

// Tools the projects are built with, set as wordmarks.
const rows = [
  ['React', 'TypeScript', 'Go', 'PostgreSQL', 'FastAPI', 'Vite'],
  ['Tailwind CSS', 'Python', 'Java', 'Play', 'Docker', 'Stripe'],
];

export function Marquee() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const left = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '-28%']);
  const right = useTransform(scrollYProgress, [0, 1], [still ? '0%' : '-28%', '0%']);

  return (
    <section ref={ref} aria-label="Tools I build with" className="overflow-hidden border-y border-white/10 py-10">
      {rows.map((row, i) => (
        <motion.ul key={i} style={{ x: i ? right : left }} className="display flex w-max items-center text-[clamp(2.5rem,7vw,6rem)] whitespace-nowrap">
          {[...row, ...row].map((name, j) => (
            <li key={j} aria-hidden={j >= row.length} className="flex items-center py-[0.08em]">
              <span className={i ? 'text-transparent [-webkit-text-stroke:1px_var(--muted)]' : ''}>{name}</span>
              <span aria-hidden="true" className="mx-8 inline-block h-[0.35em] w-[0.5em] bg-accent [clip-path:polygon(0_0,100%_10%,80%_100%,50%_70%,10%_95%)]" />
            </li>
          ))}
        </motion.ul>
      ))}
    </section>
  );
}
