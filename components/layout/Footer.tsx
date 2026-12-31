import Link from 'next/link';
import { Aperture } from '@/components/three/Aperture';
import { site } from '@/content/site';
import { FooterControls } from './FooterControls';
import { FooterMark } from './FooterMark';
import { LocalTime } from './LocalTime';

export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6">
        {/* The hover close/open easter egg is wired inside <Aperture anchor="footer">. */}
        <FooterMark>
          <Aperture anchor="footer" className="size-11" />
        </FooterMark>
        <ul className="mono-meta flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
          <li>
            Local time <LocalTime />
          </li>
          <li>{site.location}</li>
          <li>© {new Date().getFullYear()}</li>
          <li>
            <Link href="/colophon" className="tap underline underline-offset-4" data-magnetic>
              Colophon
            </Link>
          </li>
        </ul>
        <FooterControls />
      </div>
    </footer>
  );
}
