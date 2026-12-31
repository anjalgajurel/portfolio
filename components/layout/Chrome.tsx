// Header, footer, rail, overlays, motion bootstrap and the aperture canvas mount here.
import { ApertureLoader } from '@/components/motion/ApertureLoader';
import { MotionRoot } from '@/components/motion/MotionRoot';
import { bootScript } from '@/lib/motion/boot-script';
import { Cursor } from './Cursor';
import { Footer } from './Footer';
import { GrainOverlay } from './GrainOverlay';
import { Header } from './Header';
import { ScrollRail } from './ScrollRail';
import '@/styles/motion.css';

export function Chrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      <Header />
      <ScrollRail />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <ApertureLoader />
      <GrainOverlay />
      <Cursor />
      <MotionRoot />
    </>
  );
}
