'use client';

import { Component, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import '@/lib/three/state';
import {
  downgrade,
  fpsCeiling,
  minTier,
  probeCapabilities,
  rendersCanvas,
  sampleFrames,
  selectTier,
  type Tier,
} from '@/lib/three/tier';

type Scene = ComponentType<{ tier: Tier; onSlow: () => void; onFail: () => void }>;

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const afterLoadIdle = (fn: () => void) => {
  const idle = () =>
    'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200);
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
};

export function ApertureCanvas() {
  const [tier, setTier] = useState<Tier>('off');
  const [Scene, setScene] = useState<Scene | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(false);
  const ceiling = useRef<Tier>('high');
  const evaluate = useRef<() => void>(() => {});

  useEffect(() => {
    let alive = true;
    let sampled = false;
    let started = false;
    const run = () => {
      if (alive) setTier(minTier(selectTier(probeCapabilities()), ceiling.current));
    };
    evaluate.current = run;

    afterLoadIdle(async () => {
      if (!alive) return;
      started = true;
      // Only spend 30 frames sampling when the machine could render at all.
      if (rendersCanvas(selectTier(probeCapabilities()))) {
        ceiling.current = minTier(ceiling.current, fpsCeiling(await sampleFrames()));
        sampled = true;
      }
      run();
    });

    let wide = window.innerWidth >= 768;
    const rerun = async () => {
      if (!started || document.hidden) return;
      if (!sampled && rendersCanvas(selectTier(probeCapabilities()))) {
        ceiling.current = minTier(ceiling.current, fpsCeiling(await sampleFrames()));
        sampled = true;
      }
      run();
    };
    const onResize = () => {
      if (window.innerWidth >= 768 === wide) return;
      wide = !wide;
      void rerun();
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('motion:change', rerun);
    document.addEventListener('visibilitychange', rerun);
    return () => {
      alive = false;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('motion:change', rerun);
      document.removeEventListener('visibilitychange', rerun);
    };
  }, []);

  const active = rendersCanvas(tier) && !failed;

  useEffect(() => {
    if (!active || Scene) return;
    let alive = true;
    import('./IrisScene').then(
      (m) => alive && setScene(() => m.default),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [active, Scene]);

  // Fade the canvas in with the first drawn frame (the scene marks its anchor then).
  useEffect(() => {
    if (!active || !Scene) {
      setShown(false);
      return;
    }
    let frame = requestAnimationFrame(function check() {
      if (document.querySelector('[data-three="on"]')) setShown(true);
      else frame = requestAnimationFrame(check);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, Scene]);

  const onSlow = useCallback(() => {
    setTier((t) => (ceiling.current = downgrade(t)));
  }, []);
  const onFail = useCallback(() => setFailed(true), []);

  if (!active || !Scene) return null;
  return createPortal(
    <div
      aria-hidden="true"
      role="presentation"
      data-aperture-canvas={tier}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1, // above the page ground, beneath all content
        pointerEvents: 'none',
        opacity: shown ? 1 : 0,
        transition: 'opacity 300ms linear',
      }}
    >
      <Boundary onError={onFail}>
        <Scene tier={tier} onSlow={onSlow} onFail={onFail} />
      </Boundary>
    </div>,
    document.body,
  );
}
