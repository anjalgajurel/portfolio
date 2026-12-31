import { motion, useReducedMotion } from 'motion/react';
import { ease, EMAIL } from '@/lib/utils';

const links = [
  { label: 'GitHub', href: 'https://github.com/anjalgajurel' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/anjal-gajurel-031888170' },
  { label: 'Email', href: `mailto:${EMAIL}` },
];

export function Footer() {
  const still = useReducedMotion();
  return (
    <footer className="overflow-hidden px-[5vw] pt-24 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-6 text-sm text-muted">
        <p>Euless, Texas</p>
        <ul className="flex gap-6">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="text-fg hover:text-accent">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#top" className="hover:text-fg">
          Back to top
        </a>
      </div>
      <motion.p aria-hidden="true" className="display mt-10 flex justify-center text-[18.5vw] whitespace-nowrap" initial={still ? false : 'hidden'} whileInView="shown" viewport={{ once: true }} transition={{ staggerChildren: 0.05 }}>
        {[...'Gajurel'].map((letter, i) => (
          <motion.span key={i} variants={{ hidden: { y: '100%' }, shown: { y: 0, transition: { duration: 0.8, ease } } }}>
            {letter}
          </motion.span>
        ))}
      </motion.p>
    </footer>
  );
}
