import { useId } from 'react';
import { BLADES, VIEW, bladePath, expoOut, lipPath } from '@/lib/three/geometry';
import { ApertureControl } from './ApertureControl';

export type ApertureAnchor = 'hero' | 'work' | 'footer';

const FRAMES = Array.from({ length: 11 }, (_, i) => i);
const keyframes = (name: string, path: (open: number) => string) =>
  `@keyframes ${name}{${FRAMES.map((i) => `${i * 10}%{d:path("${path(expoOut(i / 10))}")}`).join('')}}`;

const BOOT = '1400ms linear backwards';
const PARTS = ':is(.iris-blade,.iris-lip,.iris-blades){animation:none!important}';
const CSS = [
  keyframes('iris-blade', bladePath),
  keyframes('iris-lip', lipPath),
  '@keyframes iris-turn{from{transform:rotate(-70deg);opacity:.35}}',
  ':where([data-iris]){aspect-ratio:1}',
  '[data-iris]>svg{display:block;width:100%;height:100%;overflow:visible;transition:opacity 300ms linear}',
  '[data-iris][data-three="on"]>svg{opacity:0}',
  `.iris-blade{animation:iris-blade ${BOOT}}.iris-lip{animation:iris-lip ${BOOT}}`,
  // Safari cannot animate `d`; the blade set turns into place instead.
  '@supports not (d:path("M0 0")){.iris-blades{animation:iris-turn 1400ms cubic-bezier(.16,1,.3,1) backwards}}',
  `html[data-motion="reduced"] ${PARTS}`,
  `@media (prefers-reduced-motion:reduce){html:not([data-motion="full"]) ${PARTS}}`,
].join('');

const TICKS = Array.from({ length: 60 }, (_, i) => i);
const round = (n: number) => Math.round(n * 1000) / 1000;

// Inline placement of the signature object. Complete without JS; the canvas crossfades over it.
export function Aperture({ anchor, className }: { anchor?: ApertureAnchor; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const url = (name: string) => `url(#${name}${id})`;
  const open = bladePath(1);
  const lip = lipPath(1);

  return (
    <div aria-hidden="true" data-iris="" data-aperture={anchor} className={className}>
      <style href="iris" precedence="default">
        {CSS}
      </style>
      <svg viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`} focusable="false">
        <defs>
          <radialGradient id={`shadow${id}`}>
            <stop offset="0.7" stopColor="#0e0e0c" stopOpacity="0" />
            <stop offset="0.82" stopColor="#0e0e0c" stopOpacity="0.3" />
            <stop offset="1" stopColor="#0e0e0c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`blade${id}`} gradientUnits="userSpaceOnUse" x1="78" y1="-10" x2="20" y2="-70">
            <stop offset="0" stopColor="#6d6c68" />
            <stop offset="0.45" stopColor="#3b3b38" />
            <stop offset="1" stopColor="#1b1b19" />
          </linearGradient>
          <linearGradient id={`metal${id}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#f4f2ec" />
            <stop offset="0.28" stopColor="#9c9a93" />
            <stop offset="0.52" stopColor="#dedbd2" />
            <stop offset="0.74" stopColor="#6f6d68" />
            <stop offset="1" stopColor="#c5c2b9" />
          </linearGradient>
          <linearGradient id={`film${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.1" stopColor="#ff4b26" />
            <stop offset="0.38" stopColor="#ff8a5c" />
            <stop offset="0.55" stopColor="#c58ad8" />
            <stop offset="0.72" stopColor="#4fb6e8" />
            <stop offset="0.95" stopColor="#35e0d0" />
          </linearGradient>
        </defs>

        <circle cy="5" r={VIEW} fill={url('shadow')} />
        <circle r="84" fill="none" stroke="#10100e" strokeWidth="0.5" />

        <g className="iris-blades">
          {Array.from({ length: BLADES }, (_, i) => {
            // Fixed light from the upper left.
            const light = Math.cos(((i * 360) / BLADES + 45 - 125) * (Math.PI / 180));
            return (
              <g key={i} transform={`rotate(${(-i * 360) / BLADES})`}>
                <path className="iris-blade" d={open} fill={url('blade')} />
                <path
                  className="iris-blade"
                  d={open}
                  fill={light > 0 ? '#fff' : '#000'}
                  fillOpacity={round(Math.abs(light) * 0.2)}
                  stroke="#e9e6dd"
                  strokeOpacity="0.5"
                  strokeWidth="0.55"
                  strokeLinejoin="round"
                />
                <path className="iris-lip" d={lip} fill="none" stroke="#ff4b26" strokeWidth="1.3" strokeLinecap="round" />
              </g>
            );
          })}
        </g>

        {/* machined ring */}
        <circle r="88.75" fill="none" stroke={url('metal')} strokeWidth="22.5" />
        <circle r="99.7" fill="none" stroke="#4a4842" strokeWidth="0.6" />
        <circle r="96" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.5" />
        <circle r="86" fill="none" stroke="#4a4842" strokeOpacity="0.75" strokeWidth="1.1" />
        <circle r="84.8" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
        {TICKS.map((i) => (
          <line
            key={i}
            y1={i % 5 ? -92 : -93.5}
            y2={-89}
            stroke="#1b1b19"
            strokeWidth={i % 5 ? 0.45 : 0.9}
            transform={`rotate(${i * 6})`}
          />
        ))}
        <path d="M0 -94.5L-2.6 -99H2.6Z" fill="#ff4b26" />

        {/* thin-film bevel */}
        <circle r="79.6" fill="none" stroke={url('film')} strokeWidth="4.6" />
        <circle r="77.3" fill="none" stroke="#0e0e0c" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle r="81.9" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.5" />
      </svg>
      <ApertureControl footer={anchor === 'footer'} />
    </div>
  );
}
