import type { Metadata } from 'next';
import { Anybody } from 'next/font/google';
import { FlagsHero, type Flag } from './FlagsHero';
import './flags.css';

const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'] });

export const metadata: Metadata = { title: 'Flags prototype', robots: { index: false } };

// Traditional order: blue, white, red, green, yellow.
const flags: Flag[] = [
  { href: '/work/huddle', title: 'Huddle', blurb: 'Posts, messages and one inbox for customers', image: '/media/huddle/cover.webp', cloth: '#2f6fe0', ink: '#ffffff' },
  { href: '/work/staywell', title: 'Staywell', blurb: 'A rental marketplace prototype', image: '/media/staywell/cover.webp', cloth: '#eef1f4', ink: '#14244f' },
  { href: '/work/gooddog', title: 'GoodDog', blurb: 'Browser games played for points', image: '/media/gooddog/cover.webp', cloth: '#d8382c', ink: '#ffffff', focus: 0 },
  { href: '/work/doody-duty', title: 'Doody Duty', blurb: 'A site for a yard cleanup service', image: '/media/doody-duty/cover.webp', cloth: '#178451', ink: '#ffffff' },
  { href: '/about', title: 'About me', blurb: 'From Nepal, building in Texas', image: '/media/portrait/portrait-960.webp', cloth: '#f5bb12', ink: '#14244f' },
];

export default function FlagsPage() {
  return <FlagsHero flags={flags} fontClass={anybody.className} fontFamily={anybody.style.fontFamily} />;
}
