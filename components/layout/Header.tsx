'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/content/site';
import { nextHeaderState, type HeaderState } from '@/lib/motion/pure';
import { AvailabilityPill } from './AvailabilityPill';

export function Header() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let state: HeaderState = { hidden: false, compact: false, y: window.scrollY };
    setHidden(false);
    const onScroll = () => {
      state = nextHeaderState(state, window.scrollY);
      setHidden(state.hidden);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return (
    <header className="site-header" data-hidden={hidden}>
      <div className="wrap flex min-h-[var(--header-h)] flex-wrap items-center justify-between gap-x-4">
        <Link href="/" className="tap font-display text-2xl leading-none" data-magnetic>
          {site.name}
        </Link>
        <nav aria-label="Primary" className="order-last w-full sm:order-none sm:ml-auto sm:w-auto">
          <ul className="flex flex-wrap gap-x-3 sm:gap-x-5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="tap mono-meta justify-center"
                  aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? 'page' : undefined}
                  data-magnetic
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <AvailabilityPill />
      </div>
    </header>
  );
}
