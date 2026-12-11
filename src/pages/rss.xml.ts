import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts({ includeDrafts: false });
  return rss({
    title: 'Deon Levon Dmello',
    description: 'Notes on AI agents in production, evaluation and the systems around them.',
    site: context.site!,
    items: posts.map(p => ({
      title: p.data.title,
      description: p.data.summary,
      pubDate: p.data.date,
      link: `/posts/${p.id}.html`,
      categories: p.data.tags,
    })),
  });
}
