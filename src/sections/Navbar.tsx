import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn, ease, EMAIL } from '@/lib/utils';

export function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  return (
    <motion.header
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease }}
    >
      <nav aria-label="Main" className={cn('flex items-center gap-1 rounded-pill p-1.5 pl-5 transition-colors duration-500', scrolled ? 'glass !bg-bg/75' : 'border border-white/10')}>
        <a href="#top" className="display mr-3 text-lg tracking-tight!">
          Anjal
        </a>
        {['About', 'Services', 'Projects'].map((label) => (
          <a key={label} href={`#${label.toLowerCase()}`} className="hidden px-3 py-2 text-sm text-fg/75 hover:text-fg sm:block">
            {label}
          </a>
        ))}
        <Button asChild size="sm">
          <a href={`mailto:${EMAIL}`}>Email me</a>
        </Button>
      </nav>
    </motion.header>
  );
}
