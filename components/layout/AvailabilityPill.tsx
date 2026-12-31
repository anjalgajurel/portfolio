import Link from 'next/link';
import { site } from '@/content/site';

const DOT = { available: 'bg-success', booked: 'bg-warning', unavailable: 'bg-error' } as const;

export function AvailabilityPill() {
  const { state, label } = site.availability;
  return (
    <Link href="/contact" className="tap justify-center">
      <span className="mono-meta inline-flex items-center gap-2 rounded-full border border-hairline-strong px-3 py-1.5">
        <span aria-hidden="true" className={`size-2 rounded-full ${DOT[state]}`} />
        {/* Dot only on narrow screens; the label stays available to screen readers. */}
        <span className="sr-only md:not-sr-only">{label}</span>
      </span>
    </Link>
  );
}
