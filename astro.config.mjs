// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// Keystatic (the local content editor) and React (which it needs) are dev-only:
// production builds contain no /keystatic or /api/keystatic routes and no Keystatic JS.
const dev = process.env.NODE_ENV !== 'production';

export default defineConfig({
  site: 'https://deondmello.me',
  // Emit /projects.html and /blog.html (not /projects/), so existing links keep working.
  build: { format: 'file' },
  // Plain <pre> blocks styled by the post layout (matches the old posts/_template.html).
  markdown: { syntaxHighlight: false },
  integrations: [
    sitemap({
      // With build.format 'file' the real URLs end in .html (e.g. /projects.html).
      serialize(item) {
        const url = new URL(item.url);
        if (url.pathname !== '/' && !/\.[a-z0-9]+$/i.test(url.pathname)) url.pathname = url.pathname.replace(/\/$/, '') + '.html';
        return { ...item, url: url.href };
      },
      filter: page => !page.includes('/keystatic'),
    }),
    ...(dev ? [react(), keystatic()] : []),
  ],
});
