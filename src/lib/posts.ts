import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/**
 * Posts to build, newest first. Drafts are left out of production builds;
 * in `npm run dev` they still render at /posts/<slug>.html so you can preview them.
 */
export async function getPosts({ includeDrafts = import.meta.env.DEV } = {}): Promise<Post[]> {
  const posts = await getCollection('blog', p => includeDrafts || !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** "Dec 2026", as used in the post list. */
export const monthYear = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "11 Dec 2026", shown above a post's title. */
export const fullDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Minutes to read at ~220 words per minute, at least 1. */
export const readingMinutes = (body = '') =>
  Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
