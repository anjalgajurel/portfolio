# Shared contracts

Spec: ../apertureEngineeringSpec.md. Foundation files (package.json, velite.config.ts, lib/content.ts,
content/site.ts, app/globals.css, app/layout.tsx, next.config.ts, tsconfig.json) are owned by the orchestrator:
do not edit them; report needed changes instead. Do not add dependencies. Do not run git commit.

Next 16 App Router, React 19, TS strict, Tailwind v4 (utility classes plus the type classes in globals.css).
Import content with `@/lib/content`, facts with `@/content/site`. `params` / `searchParams` are Promises.

## Ownership
- PAGES: app/** (except layout.tsx, globals.css), components/primitives/**, components/media/**, lib/seo/**
- MOTION: components/layout/** (Chrome.tsx included), components/motion/**, lib/motion/**, styles/motion.css
  (import motion.css from Chrome.tsx)
- APERTURE: components/three/**, lib/three/**
- CONTENT: content/work/**, content/play/**, public/media/<slug>/**, scripts/capture*.mjs

## DOM attributes (server components declare intent; client code in MOTION/APERTURE applies it)
- data-reveal="lines" | "words" | "mask" | "wipe" | "up": entrance on enter; data-reveal-delay="ms" optional.
  Content MUST be visible with JS disabled: never hide it in server CSS; motion code sets the start state.
- data-stagger on a parent: its direct children enter with 60ms stagger.
- data-skew on a media plate: scroll-velocity skew.
- data-magnetic on buttons/links.
- data-cursor="link" | "view" | "drag".
- data-aperture="hero" | "work" | "footer": only via the <Aperture anchor=.../> component.
- data-section="Label" on each top-level page section (with an id): ScrollRail indexes these.
- data-media-plane on the <img> of a work plate (3D refraction source).
- MOTION sets html[data-motion="reduced" | "full"].

## Client component APIs (PAGES imports, MOTION implements; PAGES must not write its own)
- components/motion/Marquee.tsx: `export function Marquee({ children, label }: { children: React.ReactNode; label: string })`
  children are cards; static scrollable row when reduced.
- components/motion/Metric.tsx: `export function Metric({ value, label }: { value: string; label: string })`
  SSR renders the final value; counts up once if numeric.
- Use plain next/link; MOTION intercepts internal clicks for transitions.

## Aperture API
- `<Aperture anchor="hero" className="..." />` from components/three/Aperture. SSR renders an SVG iris that is
  complete without JS. Sizing comes from className (square).
- Events on window: 'aperture:close', 'aperture:open' (MOTION dispatches them during route transitions).
- components/three/ApertureCanvas.tsx exports `ApertureCanvas()` (client); MOTION mounts it once in Chrome.
- lib/motion/store.ts (MOTION) exports `useMotionEnabled(): boolean` and `setEnable3D(on)`; APERTURE reads
  motion state from `document.documentElement.dataset.motion` and `dataset.enable3d` to stay independent.
  The store dispatches window event 'motion:change' when either changes.

## MDX blocks (PAGES implements, CONTENT writes; nothing else is allowed in a case study)
- `<Chapter title="..." align="full|wide|offset">prose, one media block, optional AnnotationList</Chapter>`
- `<MediaFrame src alt width height caption? location? />`
- `<Figure src alt width height caption? />`
- `<PullQuote>text</PullQuote>`
- `<AnnotationList items={['...']} />`
- `<CodeBlock code={'...'} lang="go" />`
- `<MetricRow items={[{label:'...',value:'...'}]} />`
- `<TwoUp>two media blocks</TwoUp>`, `<FullBleed>media</FullBleed>`, `<Spacer />`
- Body order: `## The brief` (120-180 words), 2-5 Chapters, `## Process` with artifacts, `## Reflection` with 3 bullets.
  The hero, metrics strip and next-project block come from frontmatter; do not repeat them in the body.
- Media `src` values are public paths such as `/media/huddle/cover.webp`.
