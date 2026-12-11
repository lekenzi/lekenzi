import { getCollection, type CollectionEntry } from 'astro:content';

export type ProjectEntry = CollectionEntry<'projects'>;

/** All projects, sorted by `order`. */
export async function getProjects(): Promise<ProjectEntry[]> {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

export const projectUrl = (p: ProjectEntry) => `/projects/${p.data.slug}.html`;
