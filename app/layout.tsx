import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { site } from '@/content/site';
import { Chrome } from '@/components/layout/Chrome';
import './globals.css';

const display = localFont({
  src: [
    { path: '../public/fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--ff-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});
const sans = localFont({
  src: '../public/fonts/mona-sans-latin-wght-normal.woff2',
  weight: '300 700',
  variable: '--ff-sans',
  display: 'swap',
  preload: false,
});
const mono = localFont({
  src: '../public/fonts/jetbrains-mono-latin-wght-normal.woff2',
  weight: '400 600',
  variable: '--ff-mono',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: 'Anjal Gajurel designs and builds web interfaces that move with intent and load fast.',
  openGraph: { type: 'website', siteName: site.name, images: ['/api/og'] },
};

export const viewport: Viewport = { themeColor: '#f2efe6' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
