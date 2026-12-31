'use client';

// Page-level motion bootstrap. Renders nothing.
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { attachAudio } from '@/lib/motion/audio';
import { attachMagnetic } from '@/lib/motion/magnetic';
import { scanReveals } from '@/lib/motion/reveal';
import { attachSkew } from '@/lib/motion/skew';
import { initMotionStore, isAudioOn, isMotionEnabled, useMotionEnabled } from '@/lib/motion/store';
import { createSmoothScroll, getMotionLibs, loadMotion } from '@/lib/motion/ticker';
import { useRouteTransitions } from './useRouteTransitions';

// Past this, the first paint has been read; hiding it again to animate would be a flash.
const BOOT_BUDGET_MS = 1500;

export function MotionRoot() {
  const pathname = usePathname();
  const enabled = useMotionEnabled();
  const scroll = useRef<ReturnType<typeof createSmoothScroll> | null>(null);
  const firstPath = useRef(pathname);
  const navigated = useRef(false);

  useLayoutEffect(() => initMotionStore(), []);
  useEffect(() => attachAudio(isAudioOn), []);

  useEffect(() => {
    if (!isMotionEnabled()) return;
    let cancelled = false;
    const cleanups: (() => void)[] = [attachMagnetic()];
    loadMotion()
      .then((libs) => {
        if (cancelled) return;
        const smooth = createSmoothScroll(libs);
        scroll.current = smooth;
        cleanups.push(attachSkew(libs, () => smooth.lenis.velocity), () => {
          smooth.destroy();
          scroll.current = null;
        });
      })
      .catch(() => {}); // native scroll and visible content remain
    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
    };
  }, [enabled]);

  const { consumeHistoryNavigation, arrived } = useRouteTransitions();

  // Declared before the arrival effect so new pages are prepared before the view transition snapshots them.
  useLayoutEffect(() => {
    if (pathname !== firstPath.current) navigated.current = true;
    // Back/forward restores a page the visitor has already seen.
    if (consumeHistoryNavigation()) return;
    const main = document.getElementById('main');
    if (!main) return;
    let cancelled = false;
    let cleanup = () => {};
    const scan = () => {
      const late = !navigated.current && performance.now() > BOOT_BUDGET_MS;
      cleanup = scanReveals(main, isMotionEnabled() ? getMotionLibs() : null, late);
    };
    if (!isMotionEnabled() || getMotionLibs()) scan();
    else
      loadMotion()
        .then(() => {
          if (!cancelled) scan();
        })
        .catch(() => {});
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [pathname, enabled, consumeHistoryNavigation]);

  useLayoutEffect(() => {
    const lenis = scroll.current?.lenis;
    if (lenis) {
      // Drop any in-flight inertia from the previous page.
      lenis.resize();
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    }
    arrived();
  }, [pathname, arrived]);

  return null;
}
