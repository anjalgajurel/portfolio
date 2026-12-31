'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useEnable3D, useMotionEnabled } from '@/lib/motion/store';

const ApertureCanvas = dynamic(() => import('@/components/three/ApertureCanvas').then((m) => m.ApertureCanvas), {
  ssr: false,
});

/** Requests the 3D chunk only after load + idle, and never for reduced motion unless asked. */
export function ApertureLoader() {
  const [idle, setIdle] = useState(false);
  const motion = useMotionEnabled();
  const enable3d = useEnable3D();

  useEffect(() => {
    let handle = 0;
    const wait = () => {
      handle = window.requestIdleCallback
        ? window.requestIdleCallback(() => setIdle(true), { timeout: 3000 })
        : window.setTimeout(() => setIdle(true), 200);
    };
    if (document.readyState === 'complete') wait();
    else window.addEventListener('load', wait, { once: true });
    return () => {
      window.removeEventListener('load', wait);
      if (window.cancelIdleCallback) window.cancelIdleCallback(handle);
      else clearTimeout(handle);
    };
  }, []);

  return idle && (motion || enable3d) ? <ApertureCanvas /> : null;
}
