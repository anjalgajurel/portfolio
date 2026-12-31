import { motion, useReducedMotion } from 'motion/react';
import { MaskHeading } from '@/components/motion';
import { ease, inView } from '@/lib/utils';

type Quote = { text: string; from: string };

// Add real quotes here (with permission) and the section switches to them.
const testimonials: Quote[] = [];

const principles: Quote[] = [
  { text: 'Type does most of the work.', from: 'On design' },
  { text: 'Movement should show where something came from, or what just changed.', from: 'On motion' },
  { text: 'It should load quickly on an ordinary phone and work from a keyboard.', from: 'On engineering' },
  { text: 'I explain a problem plainly before I try to solve it.', from: 'On working together' },
];

export function Testimonials() {
  const still = useReducedMotion();
  const real = testimonials.length > 0;
  return (
    <section className="px-[5vw] py-32">
      <MaskHeading className="text-[clamp(2.5rem,5vw,5rem)]">{real ? 'What people say' : 'What you can hold me to'}</MaskHeading>
      <ul className="mt-14">
        {(real ? testimonials : principles).map((quote, i) => (
          <motion.li
            key={quote.text}
            className="group relative border-t border-white/10 py-9"
            initial={still ? false : 'hidden'}
            whileInView="shown"
            viewport={inView}
          >
            <motion.span aria-hidden="true" className="absolute -top-px left-0 h-px w-full origin-left bg-accent" variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 0.8, ease } } }} />
            <motion.figure
              className={i % 2 ? 'ml-auto max-w-4xl text-right' : 'max-w-4xl'}
              variants={{ hidden: { opacity: 0, x: i % 2 ? 80 : -80 }, shown: { opacity: 1, x: 0, transition: { duration: 0.8, ease } } }}
            >
              <blockquote className="text-[clamp(1.5rem,3vw,2.75rem)] leading-tight font-medium tracking-tight transition-colors group-hover:text-accent">{quote.text}</blockquote>
              <figcaption className="mt-3 text-sm text-muted">{quote.from}</figcaption>
            </motion.figure>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
