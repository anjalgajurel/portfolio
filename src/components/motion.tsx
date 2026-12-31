import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Fragment, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { cn, ease, inView } from '@/lib/utils';

export function BlurText({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const still = useReducedMotion();
  return (
    <h1 className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="mr-[0.22em] inline-block"
          initial={still ? false : { opacity: 0, y: '0.6em', filter: 'blur(16px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, ease, delay: delay + i * 0.1 }}
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}

/** Measures where the browser wraps the text, then raises each line out of its own mask. */
export function SplitLines({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const still = useReducedMotion();
  const words = text.split(' ');

  useLayoutEffect(() => {
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== width) {
        width = entry.contentRect.width;
        setLines(null);
      }
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (lines) return;
    const rows = new Map<number, string[]>();
    ref.current!.querySelectorAll<HTMLElement>('[data-word]').forEach((el) => {
      rows.set(el.offsetTop, [...(rows.get(el.offsetTop) ?? []), el.textContent!.trim()]);
    });
    setLines([...rows.values()].map((row) => row.join(' ')));
  }, [lines]);

  return (
    <motion.p ref={ref} className={className} initial={still ? false : 'hidden'} whileInView="shown" viewport={inView} transition={{ staggerChildren: 0.09 }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {lines
          ? lines.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.12em]">
                <motion.span className="block whitespace-nowrap" variants={{ hidden: { y: '115%' }, shown: { y: 0, transition: { duration: 0.8, ease } } }}>
                  {line}
                </motion.span>
              </span>
            ))
          : words.map((word, i) => (
              <Fragment key={i}>
                <span data-word className="invisible inline-block">
                  {word}
                </span>{' '}
              </Fragment>
            ))}
      </span>
    </motion.p>
  );
}

export function Magnetic({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 14 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * 0.3);
    y.set((e.clientY - box.top - box.height / 2) * 0.4);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div className="inline-block" style={{ x, y }} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </motion.div>
  );
}

/** Clip-path wipe. The wrapper is observed, because a fully clipped element never counts as in view. */
export function Wipe({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const still = useReducedMotion();
  return (
    <motion.div className={cn('overflow-hidden', className)} initial={still ? false : 'hidden'} whileInView="shown" viewport={inView}>
      <motion.div
        className="h-full"
        variants={{
          hidden: { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 },
          shown: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, transition: { duration: 0.8, ease, delay } },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** A heading that slides up from behind a mask. */
export function MaskHeading({ children, className }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.h2 className={cn('display overflow-hidden pb-[0.14em]', className)} initial={still ? false : 'hidden'} whileInView="shown" viewport={inView}>
      <motion.span className="block" variants={{ hidden: { y: '110%', rotate: 3 }, shown: { y: 0, rotate: 0, transition: { duration: 0.8, ease } } }}>
        {children}
      </motion.span>
    </motion.h2>
  );
}
