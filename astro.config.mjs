// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://deondmello.me',
  // Emit /projects.html and /blog.html (not /projects/), so existing links keep working.
  build: { format: 'file' },
  // Plain <pre> blocks styled by the post layout (matches the old posts/_template.html).
  markdown: { syntaxHighlight: false },
});
