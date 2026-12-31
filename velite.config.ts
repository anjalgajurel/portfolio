import { defineConfig, defineCollection, s } from 'velite';

const media = s.object({
  src: s.string(),
  alt: s.string().min(1),
  width: s.number(),
  height: s.number(),
  caption: s.string().optional(),
  location: s.string().optional(),
  video: s.boolean().default(false),
  poster: s.string().optional(),
});

const discipline = s.enum(['design', 'motion', 'graphics', 'code']);

const work = defineCollection({
  name: 'Project',
  pattern: 'work/*.mdx',
  schema: s.object({
    title: s.string().max(42),
    slug: s.slug('work'),
    summary: s.string().max(160),
    seoDescription: s.string().max(150),
    year: s.number(),
    disciplines: s.array(discipline).min(1),
    role: s.string().min(1),
    team: s.array(s.string()).optional(),
    timeline: s.string().optional(),
    stack: s.array(s.string()).min(1),
    liveUrl: s.string().url().optional(),
    repoUrl: s.string().url().optional(),
    cover: media,
    gallery: s.array(media).default([]),
    metrics: s.array(s.object({ label: s.string(), value: s.string() })).max(3).optional(),
    featured: s.boolean().default(false),
    order: s.number(),
    draft: s.boolean().default(false),
    body: s.mdx(),
  }),
});

const play = defineCollection({
  name: 'Experiment',
  pattern: 'play/*.mdx',
  schema: s.object({
    title: s.string(),
    slug: s.slug('play'),
    summary: s.string().max(160),
    year: s.number(),
    type: s.enum(['shader', 'motion', 'graphics', 'tool']),
    href: s.string().optional(),
    cover: media.optional(),
    order: s.number(),
    draft: s.boolean().default(false),
    body: s.mdx(),
  }),
});

export default defineConfig({
  root: 'content',
  output: { data: '.velite', assets: 'public/media/built', base: '/media/built/', clean: true },
  collections: { work, play },
  strict: true,
});
