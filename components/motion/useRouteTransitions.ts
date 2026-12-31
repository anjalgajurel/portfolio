'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { transitionTarget } from '@/lib/motion/pure';
import { isMotionEnabled } from '@/lib/motion/store';

// close (220) + swap + reveal (240) stays inside the 700ms budget.
const CLOSE_MS = 220;
const FADE_MS = 180;
const RENDER_WAIT_MS = 600;
const GIVE_UP_MS = 4000;

const emit = (name: 'aperture:close' | 'aperture:open') => window.dispatchEvent(new Event(name));

export function useRouteTransitions() {
  const router = useRouter();
  const timers = useRef<number[]>([]);
  const resolveSwap = useRef<(() => void) | null>(null);
  const closed = useRef(false);
  const history = useRef(false);
  const lastPath = useRef('');

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    resolveSwap.current?.();
    resolveSwap.current = null;
    delete document.documentElement.dataset.transition;
    if (closed.current) {
      closed.current = false;
      emit('aperture:open');
    }
  }, []);

  useEffect(() => {
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

    const go = (path: string) => {
      finish(); // a second click replaces the first; input is never blocked
      const motion = isMotionEnabled();
      if (motion) {
        emit('aperture:close');
        closed.current = true;
      }
      const swap = () => {
        if (document.startViewTransition) {
          const transition = document.startViewTransition(
            () =>
              new Promise<void>((resolve) => {
                resolveSwap.current = resolve;
                router.push(path);
                later(resolve, RENDER_WAIT_MS);
              }),
          );
          // Rejects when skipped (hidden tab, newer transition); navigation still happens.
          transition.ready.catch(() => {});
        } else {
          document.documentElement.dataset.transition = 'out';
          later(() => router.push(path), FADE_MS);
        }
        later(finish, GIVE_UP_MS);
      };
      if (motion) later(swap, CLOSE_MS);
      else swap();
    };

    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!link || link.closest('[data-no-transition], [data-dragging="true"]')) return;
      const path = transitionTarget({
        href: link.getAttribute('href'),
        current: window.location.href,
        button: e.button,
        metaKey: e.metaKey,
        ctrlKey: e.ctrlKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        defaultPrevented: e.defaultPrevented,
        target: link.getAttribute('target'),
        download: link.hasAttribute('download'),
        rel: link.getAttribute('rel'),
      });
      if (!path) return;
      // next/link sees defaultPrevented and leaves the navigation to us.
      e.preventDefault();
      go(path);
    };

    lastPath.current = window.location.pathname;
    const onPop = () => {
      // Hash-only history entries do not change the page.
      if (window.location.pathname !== lastPath.current) history.current = true;
      finish();
    };
    // Capture on window runs before React's delegated handlers.
    window.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop, true);
    return () => {
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop, true);
      finish();
    };
  }, [router, finish]);

  const consumeHistoryNavigation = useCallback(() => {
    const was = history.current;
    history.current = false;
    return was;
  }, []);

  const arrived = useCallback(() => {
    lastPath.current = window.location.pathname;
    finish();
  }, [finish]);

  return { consumeHistoryNavigation, arrived };
}
