#!/usr/bin/env node
// Checks every internal href/src in the built site: the target file must exist in dist,
// and any #fragment must match an id on the target page. External links are skipped.
// Usage: node scripts/check-links.mjs [distDir]
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(dist).filter(f => f.endsWith('.html'));
const ids = new Map();
const idsOf = file => {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  return ids.get(file);
};

/** Resolve a URL path to a file in dist, the way GitHub Pages does. */
const toFile = path => {
  const p = join(dist, decodeURIComponent(path));
  for (const c of [p, join(p, 'index.html'), p + '.html']) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};

let errors = 0, checked = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const pageUrl = '/' + relative(dist, page).split(sep).join('/');
  for (const [, attr, url] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue; // http:, mailto:, data:, //cdn...
    checked++;
    const [pathPart, hash] = url.split('#');
    const abs = pathPart ? new URL(pathPart, 'https://x' + pageUrl).pathname : pageUrl;
    const target = toFile(abs);
    if (!target) { console.error(`✗ ${pageUrl}: ${attr}="${url}" → ${abs} not found`); errors++; continue; }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) {
      console.error(`✗ ${pageUrl}: ${attr}="${url}" → no id="${hash}" on ${abs}`); errors++;
    }
  }
}
console.log(`${pages.length} pages, ${checked} internal links checked, ${errors} broken`);
process.exit(errors ? 1 : 0);
