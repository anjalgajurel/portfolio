import { work, play } from '#content';

export type Project = (typeof work)[number];
export type Experiment = (typeof play)[number];
export type Media = Project['cover'];
export type Discipline = Project['disciplines'][number];

const visible = <T extends { draft: boolean; order: number }>(items: T[]) =>
  items
    .filter((i) => process.env.NODE_ENV !== 'production' || !i.draft)
    .sort((a, b) => a.order - b.order);

export const projects: Project[] = visible(work);
export const experiments: Experiment[] = visible(play);
export const featuredProjects = projects.filter((p) => p.featured).slice(0, 5);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const nextProject = (slug: string) =>
  projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length]!;
