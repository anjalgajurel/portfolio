import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';
import { MaskHeading } from '@/components/motion';
import { cn, ease, inView } from '@/lib/utils';

function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    e.currentTarget.style.setProperty('--x', `${x * 100}%`);
    e.currentTarget.style.setProperty('--y', `${y * 100}%`);
    if (still || e.pointerType !== 'mouse') return;
    rotateX.set((0.5 - y) * 8);
    rotateY.set((x - 0.5) * 8);
  };

  return (
    <motion.div
      className={cn('flex', className)}
      variants={{ hidden: { opacity: 0, y: 80, rotateZ: 2 }, shown: { opacity: 1, y: 0, rotateZ: 0, transition: { duration: 0.8, ease } } }}
    >
      <motion.div
        className="glass spotlight flex w-full flex-col justify-between gap-16 rounded-lg p-8 md:p-10"
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        onPointerMove={move}
        onPointerLeave={() => {
          rotateX.set(0);
          rotateY.set(0);
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

const title = 'display text-[clamp(2.2rem,4vw,3.75rem)]';

export function Services() {
  const still = useReducedMotion();
  return (
    <section id="services" className="relative px-[5vw] py-24">
      <div aria-hidden="true" className="absolute top-1/3 left-1/4 size-[40vw] rounded-full bg-accent/10 blur-[120px]" />
      <MaskHeading className="max-w-[12ch] text-[clamp(3rem,7vw,7rem)]">What you can hire me to do</MaskHeading>
      <motion.div className="mt-16 grid gap-5 md:grid-cols-12" initial={still ? false : 'hidden'} whileInView="shown" viewport={inView} transition={{ staggerChildren: 0.12 }}>
        <TiltCard className="md:col-span-7 md:row-span-2">
          <svg viewBox="0 0 400 180" className="w-full" aria-hidden="true" fill="none" stroke="var(--accent)">
            {Array.from({ length: 9 }, (_, i) => (
              <motion.path
                key={i}
                d={`M0 ${30 + i * 15} C90 ${-20 + i * 22}, 210 ${190 - i * 14}, 400 ${40 + i * 13}`}
                strokeOpacity={0.15 + i * 0.09}
                initial={still ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={inView}
                transition={{ duration: 1.4, ease, delay: 0.3 + i * 0.07 }}
              />
            ))}
          </svg>
          <div>
            <h3 className={title}>Motion and interaction</h3>
            <p className="mt-4 max-w-md text-muted">Scroll scenes, cloth and shader work, transitions that show where something came from. Every one has a calm version for people who ask for less movement.</p>
          </div>
        </TiltCard>
        <TiltCard className="md:col-span-5">
          <h3 className={title}>Front ends that load fast</h3>
          <p className="text-muted">React and TypeScript, designed for a phone first. On Huddle, splitting the bundle took the first download from 202 kB to 100 kB.</p>
        </TiltCard>
        <TiltCard className="md:col-span-5">
          <h3 className={title}>The part behind it</h3>
          <p className="text-muted">APIs and PostgreSQL in Go, Python or Java: accounts, inboxes, bookings and payments, with tests that keep one customer's data away from another's.</p>
        </TiltCard>
      </motion.div>
    </section>
  );
}
