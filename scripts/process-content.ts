/**
 * Local content processing. Run with `npm run process`.
 *
 *   1. validate   Zod-check every blog post and project (same schemas as the site)
 *   2. images     covers + gallery → max 1600px wide, WebP, metadata stripped; references updated
 *   3. reading    readingTime = ceil(words / 200), written into each post's frontmatter
 *   4. links      internal links must resolve; external 4xx/5xx are reported, never fatal
 *   5. og         1200×630 share images → public/og/{slug}.png and public/og/projects/{slug}.png
 *   6. enrich     placeholder for a future local-LLM step; off by default, does nothing
 *
 * Idempotent: a file is only written when its content actually changes.
 *
 * Flags:
 *   --check          change nothing; exit 1 if content is invalid or not processed (used by CI)
 *   --skip-external  don't fetch external links (used by the pre-commit hook)
 *   --stage          `git add` every file this run wrote or deleted (used by the pre-commit hook)
 *   --enrich         run the enrich() stage (currently a no-op)
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, unlinkSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, basename, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseDocument, type Document } from 'yaml';
import { z } from 'astro/zod';
import sharp from 'sharp';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { makeBlogSchema, makeProjectSchema } from '../src/content/schemas.ts';
import { readingTime } from '../src/lib/reading-time.ts';

const ROOT = resolve(import.meta.dirname, '..');
const BLOG_DIR = join(ROOT, 'src/content/blog');
const PROJECTS_DIR = join(ROOT, 'src/content/projects');
const PUBLIC = join(ROOT, 'public');
const MAX_WIDTH = 1600;

const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const SKIP_EXTERNAL = CHECK || args.has('--skip-external');
const STAGE = args.has('--stage');
const ENRICH = args.has('--enrich');

const rel = (p: string) => relative(ROOT, p);
const errors: string[] = [];
const warnings: string[] = [];
const pending: string[] = []; // things --check found unprocessed
const touched = new Set<string>(); // files written or deleted (for --stage)

// ───────────────────────── content files ─────────────────────────

type Kind = 'blog' | 'project';
interface Entry {
  kind: Kind;
  file: string;
  slug: string;
  doc: Document;      // YAML document (frontmatter for posts), edited in place
  body: string;       // Markdown body (post) or the `body` field (project)
  before: string;     // file content as read
  head: string;       // for posts: text after the frontmatter
  data: Record<string, any>;
}

const FM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

function load(kind: Kind, file: string): Entry {
  const raw = readFileSync(file, 'utf8');
  if (kind === 'blog') {
    const m = raw.match(FM);
    if (!m) throw new Error(`${rel(file)}: missing --- frontmatter ---`);
    const doc = parseDocument(m[1]);
    const head = raw.slice(m[0].length);
    return { kind, file, slug: basename(file).replace(/\.mdx?$/, ''), doc, body: head, before: raw, head, data: (doc.toJS() ?? {}) as Record<string, any> };
  }
  const doc = parseDocument(raw);
  const data = (doc.toJS() ?? {}) as Record<string, any>;
  return { kind, file, slug: basename(file, '.yaml'), doc, body: typeof data.body === 'string' ? data.body : '', before: raw, head: '', data };
}

function serialize(e: Entry): string {
  const yaml = e.doc.toString({ lineWidth: 0 });
  return e.kind === 'blog' ? `---\n${yaml}---\n${e.head}` : yaml;
}

/** Set a field; returns true if the value changed. */
function set(e: Entry, path: (string | number)[], value: unknown): boolean {
  const cur = e.doc.getIn(path);
  const curJs = cur && typeof cur === 'object' && 'toJSON' in cur ? (cur as any).toJSON() : cur;
  if (JSON.stringify(curJs) === JSON.stringify(value)) return false;
  e.doc.setIn(path, value);
  e.data = e.doc.toJS() as Record<string, any>;
  return true;
}

function save(e: Entry) {
  const next = serialize(e);
  if (next === e.before) return;
  if (CHECK) return;
  writeFileSync(e.file, next);
  e.before = next;
  touched.add(e.file);
  console.log(`  wrote ${rel(e.file)}`);
}

const list = (dir: string, re: RegExp) => (existsSync(dir) ? readdirSync(dir).filter(f => re.test(f)).sort().map(f => join(dir, f)) : []);
const posts = list(BLOG_DIR, /\.mdx?$/).map(f => load('blog', f));
const projects = list(PROJECTS_DIR, /\.yaml$/).map(f => load('project', f));
const all = [...posts, ...projects];

// Image fields hold a path relative to the content file. Validate that shape and that the file exists.
const imageRef = z.string().min(1);
const imagePaths = (e: Entry): { path: (string | number)[]; ref: string }[] => {
  const out: { path: (string | number)[]; ref: string }[] = [];
  if (typeof e.data.cover === 'string' && e.data.cover) out.push({ path: ['cover'], ref: e.data.cover });
  if (e.kind === 'project' && Array.isArray(e.data.gallery))
    e.data.gallery.forEach((g: any, i: number) => typeof g?.image === 'string' && out.push({ path: ['gallery', i, 'image'], ref: g.image }));
  return out;
};
const resolveRef = (e: Entry, ref: string) => resolve(dirname(e.file), ref);

// ───────────────────────── 1. validate ─────────────────────────

function validate() {
  console.log('1. validate');
  const blogSchema = makeBlogSchema(imageRef);
  const projectSchema = makeProjectSchema(imageRef);
  const orders = new Map<number, string>();
  for (const e of all) {
    const res = (e.kind === 'blog' ? blogSchema : projectSchema).safeParse(e.data);
    if (!res.success) for (const i of res.error.issues) errors.push(`${rel(e.file)}:${i.path.join('.') || '(root)'}: ${i.message}`);
    if (e.kind === 'project') {
      if (e.data.slug !== e.slug) errors.push(`${rel(e.file)}:slug: "${e.data.slug}" must match the file name "${e.slug}"`);
      if (e.data.diagram && !e.data.diagramCaption) errors.push(`${rel(e.file)}:diagramCaption: required when diagram is set`);
      const o = e.data.order;
      if (typeof o === 'number') orders.has(o) ? warnings.push(`${rel(e.file)}:order: ${o} is also used by ${orders.get(o)}`) : orders.set(o, rel(e.file));
    }
    for (const { path, ref } of imagePaths(e))
      if (!existsSync(resolveRef(e, ref))) errors.push(`${rel(e.file)}:${path.join('.')}: image not found: ${ref}`);
  }
}

// ───────────────────────── 2. images ─────────────────────────

async function images() {
  console.log('2. images');
  for (const e of all) {
    let changed = false;
    for (const { path, ref } of imagePaths(e)) {
      const src = resolveRef(e, ref);
      if (!existsSync(src)) continue;
      const meta = await sharp(src).metadata();
      const isWebp = meta.format === 'webp';
      const tooWide = (meta.width ?? 0) > MAX_WIDTH;
      const hasMeta = !!(meta.exif || meta.xmp || meta.iptc || meta.icc);
      if (isWebp && !tooWide && !hasMeta && extname(src) === '.webp') continue;
      const dest = src.replace(/\.[^.]+$/, '.webp');
      const newRef = ref.replace(/\.[^.]+$/, '.webp');
      if (CHECK) { pending.push(`${rel(e.file)}:${path.join('.')}: ${ref} needs processing (WebP, ≤${MAX_WIDTH}px, no metadata)`); continue; }
      // rotate() applies EXIF orientation before the metadata is dropped (sharp drops it by default).
      const out = await sharp(src).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      writeFileSync(dest, out);
      touched.add(dest);
      if (dest !== src) { unlinkSync(src); touched.add(src); }
      console.log(`  ${rel(src)} → ${rel(dest)} (${meta.width}px → ${Math.min(meta.width ?? 0, MAX_WIDTH)}px)`);
      changed = set(e, path, newRef) || changed;
    }
    if (changed) save(e);
  }
}

// ───────────────────────── 3. reading time ─────────────────────────

function reading() {
  console.log('3. reading time');
  for (const e of posts) {
    const minutes = readingTime(e.body);
    if (e.data.readingTime === minutes) continue;
    if (CHECK) { pending.push(`${rel(e.file)}:readingTime: should be ${minutes}`); continue; }
    if (set(e, ['readingTime'], minutes)) save(e);
  }
}

// ───────────────────────── 4. links ─────────────────────────

/** Every path the built site serves. */
function routes(): Set<string> {
  const r = new Set(['/', '/index.html', '/projects.html', '/blog.html', '/rss.xml', '/sitemap-index.xml']);
  for (const p of projects) r.add(`/projects/${p.slug}.html`);
  for (const p of posts) if (p.data.draft === false) r.add(`/posts/${p.slug}.html`);
  const walk = (d: string) => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : r.add('/' + relative(PUBLIC, p).split('\\').join('/')); });
  if (existsSync(PUBLIC)) walk(PUBLIC);
  return r;
}

function linksIn(e: Entry): string[] {
  const text = [e.body, e.data.problem, e.data.learned, e.data.next, ...(e.data.built ?? [])].filter(Boolean).join('\n');
  const found = [...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g), ...text.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  if (e.kind === 'project') found.push(...(e.data.links ?? []).map((l: any) => l?.url), e.data.demoUrl);
  return found.filter((u): u is string => typeof u === 'string' && !!u);
}

async function links() {
  console.log('4. links');
  const known = routes();
  const draftPosts = new Set(posts.filter(p => p.data.draft !== false).map(p => `/posts/${p.slug}.html`));
  const external = new Map<string, string[]>();
  for (const e of all) {
    for (const url of linksIn(e)) {
      if (/^(mailto|tel):/i.test(url) || url.startsWith('#')) continue;
      if (/^https?:\/\//i.test(url)) {
        const u = new URL(url);
        if (u.hostname === 'deondmello.me') { checkInternal(e, u.pathname, url); continue; }
        external.set(url, [...(external.get(url) ?? []), rel(e.file)]);
        continue;
      }
      checkInternal(e, url.split('#')[0].split('?')[0], url);
    }
  }
  function checkInternal(e: Entry, path: string, original: string) {
    if (!path) return;
    if (!path.startsWith('/')) { errors.push(`${rel(e.file)}: link "${original}" must be site-absolute (start with /)`); return; }
    const p = path === '' ? '/' : path;
    if (known.has(p)) return;
    if (draftPosts.has(p)) {
      const msg = `${rel(e.file)}: link "${original}" points at a draft post`;
      e.kind === 'blog' && e.data.draft !== false ? warnings.push(msg) : errors.push(msg);
      return;
    }
    errors.push(`${rel(e.file)}: internal link "${original}" does not resolve`);
  }
  if (SKIP_EXTERNAL) { if (external.size) console.log(`  skipped ${external.size} external link(s)`); return; }
  const urls = [...external.keys()];
  const check = async (url: string) => {
    const go = (method: string) => fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(10_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
    try {
      let res = await go('HEAD');
      if (res.status === 405 || res.status === 403 || res.status === 404) res = await go('GET'); // some hosts reject HEAD
      if (res.status >= 400) warnings.push(`external ${res.status}: ${url} (in ${external.get(url)!.join(', ')})`);
    } catch (err) {
      warnings.push(`external unreachable: ${url} (${(err as Error).name}) (in ${external.get(url)!.join(', ')})`);
    }
  };
  for (let i = 0; i < urls.length; i += 6) await Promise.all(urls.slice(i, i + 6).map(check));
  console.log(`  checked ${urls.length} external link(s)`);
}

// ───────────────────────── 5. OG images ─────────────────────────

const font = (pkg: string, file: string) => readFileSync(join(ROOT, 'node_modules/@fontsource', pkg, 'files', file));
let fonts: Parameters<typeof satori>[1]['fonts'] | undefined;
const C = { bg: '#ffffff', ink: '#161922', muted: '#5d6273', line: '#e3e5ee', accent: '#4257d6', surface: '#f7f8fb' };

type Node = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, ...children: (Node | string)[]): Node => ({ type, props: { style, children } });

function card(kicker: string, title: string, summary: string): Node {
  return h('div', {
      width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px',
      backgroundColor: C.bg, backgroundImage: 'radial-gradient(circle at 12% 0%, rgba(66,87,214,0.13), rgba(255,255,255,0) 55%)',
      fontFamily: 'Geist', color: C.ink,
    },
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Geist Mono', fontSize: 20, letterSpacing: 1.2, color: C.muted },
      h('div', { display: 'flex', alignItems: 'center' }, h('div', { width: 12, height: 12, borderRadius: 6, backgroundColor: C.accent, marginRight: 14 }), 'AI ENGINEER · BAYER'),
      'DEONDMELLO.ME'),
    h('div', { display: 'flex', flexDirection: 'column' },
      h('div', { fontFamily: 'Geist Mono', fontSize: 22, letterSpacing: 2.4, color: C.accent, textTransform: 'uppercase', marginBottom: 18 }, kicker),
      h('div', { fontSize: title.length > 48 ? 58 : 70, fontWeight: 600, letterSpacing: -2.2, lineHeight: 1.06, marginBottom: 22 }, title),
      h('div', { fontSize: 28, lineHeight: 1.45, color: C.muted, maxWidth: 980, lineClamp: 3, display: 'block' }, summary)),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${C.line}`, paddingTop: 26 },
      h('div', { fontSize: 26, fontWeight: 600, letterSpacing: -0.5 }, 'Deon Levon Dmello'),
      h('div', { width: 52, height: 52, borderRadius: 12, backgroundColor: C.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 600, letterSpacing: -1 }, 'DD')),
  );
}

async function render(node: Node): Promise<Buffer> {
  fonts ??= [
    { name: 'Geist', data: font('geist-sans', 'geist-sans-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Geist', data: font('geist-sans', 'geist-sans-latin-600-normal.woff'), weight: 600, style: 'normal' },
    { name: 'Geist Mono', data: font('geist-mono', 'geist-mono-latin-400-normal.woff'), weight: 400, style: 'normal' },
  ];
  const svg = await satori(node as any, { width: 1200, height: 630, fonts });
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
}

async function og() {
  console.log('5. OG images');
  const month = (d: unknown) => new Date(String(d)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  for (const e of all) {
    if (errors.some(x => x.startsWith(rel(e.file)))) continue; // invalid content: don't render
    const isPost = e.kind === 'blog';
    const url = isPost ? `/og/${e.slug}.png` : `/og/projects/${e.slug}.png`;
    const out = join(PUBLIC, url);
    // Drafts get no share image: everything in public/ is deployed, so it would leak the draft.
    if (isPost && e.data.draft !== false) {
      if (existsSync(out)) {
        if (CHECK) pending.push(`${rel(out)}: draft has an OG image; it would be published`);
        else { unlinkSync(out); touched.add(out); console.log(`  removed ${rel(out)} (draft)`); }
      }
      if (e.data.ogImage !== undefined) {
        if (CHECK) pending.push(`${rel(e.file)}:ogImage: drafts should not have one`);
        else { e.doc.delete('ogImage'); e.data = e.doc.toJS() as Record<string, any>; save(e); }
      }
      continue;
    }
    if (CHECK) {
      if (e.data.ogImage !== url) pending.push(`${rel(e.file)}:ogImage: should be ${url}`);
      else if (!existsSync(out)) pending.push(`${rel(e.file)}:ogImage: ${rel(out)} is missing`);
      continue;
    }
    const png = await render(isPost
      ? card(`Blog · ${month(e.data.date)}`, e.data.title, e.data.summary)
      : card(e.data.kicker, e.data.title, e.data.lede));
    if (!existsSync(out) || !readFileSync(out).equals(png)) {
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, png);
      touched.add(out);
      console.log(`  wrote ${rel(out)}`);
    }
    if (set(e, ['ogImage'], url)) save(e);
  }
}

// ───────────────────────── 6. enrich (off) ─────────────────────────

/**
 * ENRICH STAGE: intentionally empty and off by default (enable with --enrich).
 * A local LLM step can go here later, e.g. draft summaries or suggest tags, writing
 * suggestions for review rather than overwriting fields. It must not call any network API.
 */
async function enrich() {
  if (!ENRICH) return;
  console.log('6. enrich (no-op: nothing configured)');
}

// ───────────────────────── run ─────────────────────────

const report = () => {
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
  for (const p of pending) console.error(`  ✗ not processed: ${p}`);
  for (const e of errors) console.error(`  ✗ ${e}`);
};

validate();
if (errors.length) { report(); console.error(`\n${errors.length} error(s). Fix them and run npm run process again.`); process.exit(1); }
await images();
reading();
await links();
await og();
await enrich();
report();

if (STAGE && touched.size) execFileSync('git', ['add', '-A', '--', ...[...touched].map(rel)], { cwd: ROOT, stdio: 'inherit' });

const summary = `${posts.length} post(s), ${projects.length} project(s): ${errors.length} error(s), ${warnings.length} warning(s)`;
if (errors.length) { console.error(`\n${summary}`); process.exit(1); }
if (CHECK && pending.length) { console.error(`\n${summary}, ${pending.length} unprocessed. Run npm run process and commit the result.`); process.exit(1); }
console.log(`\n${summary}${CHECK ? ' (check only)' : `, ${touched.size} file(s) changed`}`);
