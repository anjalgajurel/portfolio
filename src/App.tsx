import Lenis from 'lenis';
import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { About } from '@/sections/About';
import { Cta } from '@/sections/Cta';
import { Footer } from '@/sections/Footer';
import { Hero } from '@/sections/Hero';
import { Marquee } from '@/sections/Marquee';
import { Navbar } from '@/sections/Navbar';
import { Projects } from '@/sections/Projects';
import { Services } from '@/sections/Services';
import { Testimonials } from '@/sections/Testimonials';

export default function App() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden="true" className="grain" />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Projects />
        <Testimonials />
        <Cta />
      </main>
      <Footer />
    </MotionConfig>
  );
}
