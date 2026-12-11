/**
 * Keystatic: a local-only editor for src/content. Runs in `npm run dev` at http://127.0.0.1:4321/keystatic.
 * It is not part of production builds (see astro.config.mjs).
 *
 * Every field here mirrors src/content/schemas.ts. If you change one, change the other.
 */
import { config, collection, fields } from '@keystatic/core';
import { DIAGRAM_NAMES } from './src/content/diagram-names';

const SLUG = { regex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: 'Lowercase words separated by hyphens' };
const req = { validation: { isRequired: true } } as const;
const derived = 'Set by `npm run process`; leave empty.';

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'deondmello.me' } },
  collections: {
    blog: collection({
      label: 'Blog posts',
      path: 'src/content/blog/*',
      slugField: 'title',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } }, slug: { label: 'File name (URL slug)', validation: { pattern: SLUG } } }),
        date: fields.date({ label: 'Date', ...req }),
        summary: fields.text({ label: 'Summary', description: 'One sentence, shown in the list and under the title.', multiline: true, ...req }),
        tags: fields.array(fields.text({ label: 'Tag', ...req }), { label: 'Tags', itemLabel: p => p.value }),
        draft: fields.checkbox({ label: 'Draft', description: 'Drafts are not published.', defaultValue: true }),
        cover: fields.image({ label: 'Cover image', directory: 'src/assets/blog', publicPath: '../../assets/blog/' }),
        readingTime: fields.integer({ label: 'Reading time (minutes)', description: derived }),
        ogImage: fields.text({ label: 'OG image', description: derived }),
        body: fields.markdoc({ label: 'Body', extension: 'md' }),
      },
    }),

    projects: collection({
      label: 'Projects',
      path: 'src/content/projects/*',
      // The slug is both the `slug` field and the file name, so they can never disagree.
      slugField: 'slug',
      format: { data: 'yaml' },
      columns: ['title', 'order'],
      schema: {
        title: fields.text({ label: 'Title', ...req }),
        slug: fields.slug({
          name: { label: 'Slug', description: 'URL and file name, e.g. image-colorization → /projects/image-colorization.html', validation: { isRequired: true, pattern: SLUG } },
          slug: { label: 'File name', description: 'Keep this the same as the slug.', validation: { pattern: SLUG } },
        }),
        order: fields.integer({ label: 'Order', description: 'Position on /projects.html (1 = first).', ...req }),
        featured: fields.checkbox({ label: 'Featured on the home page', defaultValue: false }),
        kicker: fields.text({ label: 'Kicker', description: 'e.g. AI advisor · Full stack · 2025', ...req }),
        lede: fields.text({ label: 'Lede', multiline: true, ...req }),
        period: fields.text({ label: 'Period', description: 'Shown on the card, e.g. May – Jul 2025', ...req }),
        summary: fields.text({ label: 'Home card summary', description: 'Blurb on the home page card. Falls back to the lede.', multiline: true }),
        tags: fields.array(fields.text({ label: 'Tag', ...req }), { label: 'Tags', itemLabel: p => p.value, validation: { length: { min: 1 } } }),
        meta: fields.object(
          {
            role: fields.text({ label: 'Role', ...req }),
            when: fields.text({ label: 'When', ...req }),
            context: fields.text({ label: 'Context', ...req }),
            stack: fields.text({ label: 'Stack', ...req }),
          },
          { label: 'Meta' },
        ),
        problem: fields.text({ label: 'The problem', description: 'Inline Markdown: **bold**, `code`, [link](url).', multiline: true }),
        built: fields.array(fields.text({ label: 'Item', multiline: true, ...req }), { label: 'What I built', itemLabel: p => p.value.slice(0, 80), validation: { length: { min: 1 } } }),
        learned: fields.text({ label: 'What I learned', multiline: true }),
        next: fields.text({ label: "What I'd do next", multiline: true }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', ...req }),
            url: fields.url({ label: 'URL', ...req }),
            primary: fields.checkbox({ label: 'Primary button', defaultValue: false }),
          }),
          { label: 'Links', itemLabel: p => p.fields.label.value, validation: { length: { min: 1 } } },
        ),
        stats: fields.array(
          fields.object({ value: fields.text({ label: 'Value', ...req }), label: fields.text({ label: 'Label', ...req }) }),
          { label: 'Stats', itemLabel: p => `${p.fields.value.value} ${p.fields.label.value}` },
        ),
        diagram: fields.select({
          label: 'Diagram',
          options: [{ label: 'None', value: '' }, ...DIAGRAM_NAMES.map(n => ({ label: n, value: n }))],
          defaultValue: '',
        }),
        diagramCaption: fields.text({ label: 'Diagram caption', multiline: true }),
        cover: fields.image({ label: 'Cover image', directory: 'src/assets/projects', publicPath: '../../assets/projects/' }),
        gallery: fields.array(
          fields.object({
            image: fields.image({ label: 'Image', directory: 'src/assets/projects', publicPath: '../../assets/projects/', ...req }),
            caption: fields.text({ label: 'Caption' }),
          }),
          { label: 'Gallery', itemLabel: p => p.fields.caption.value || 'Image' },
        ),
        demoUrl: fields.url({ label: 'Demo URL' }),
        body: fields.text({ label: 'Body (Markdown)', description: 'Extra sections. When set, the diagram comes right after it.', multiline: true }),
        ogImage: fields.text({ label: 'OG image', description: derived }),
      },
    }),
  },
});
