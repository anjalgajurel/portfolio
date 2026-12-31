import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { BlurText, Magnetic } from '@/components/motion';
import { Shader, silk } from '@/components/Shader';
import { Button } from '@/components/ui/button';
import { ease, EMAIL } from '@/lib/utils';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 180]);
  const rise = (delay: number) => ({
    initial: still ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease, delay },
  }) as const;

  return (
    <section id="top" ref={ref} className="relative flex h-screen min-h-[620px] items-end overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y }}>
        <Shader fragment={silk} className="size-full" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-transparent" />
      <div className="relative w-full px-[5vw] pb-[8vh]">
        <BlurText text="I make interfaces that catch the wind." delay={0.3} className="display max-w-[14ch] text-[clamp(3.4rem,10vw,10rem)]" />
        <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
          <motion.p {...rise(1.1)} className="max-w-md text-lg text-fg/75">
            Anjal Gajurel, a creative developer born in Nepal and working from Euless, Texas. I design it, build it and make it move.
          </motion.p>
          <motion.div {...rise(1.25)} className="flex flex-wrap gap-3">
            <Magnetic>
              <Button asChild>
                <a href="#projects">See the projects</a>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button asChild variant="glass">
                <a href={`mailto:${EMAIL}`}>Start a conversation</a>
              </Button>
            </Magnetic>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
