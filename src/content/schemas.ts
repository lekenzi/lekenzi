/**
 * Content schemas, shared by Astro (src/content.config.ts) and the processing script
 * (scripts/process-content.ts). Keystatic (keystatic.config.ts) mirrors these field for field.
 *
 * `img` is the schema used for image fields: Astro passes its image() helper, the script passes a
 * plain path string, so both validate the same shape.
 */
import { z } from 'astro/zod';
import { DIAGRAM_NAMES } from './diagram-names';

const text = z.string().trim().min(1);
/** Optional field; the editor may save an empty value as '' or null, which counts as unset. */
const opt = <T extends z.ZodType>(t: T) => z.preprocess(v => (v === '' || v === null ? undefined : v), t.optional());

export const makeProjectSchema = <I extends z.ZodType>(img: I) =>
  z.object({
    title: text,
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase words separated by hyphens'),
    order: z.number().int(),
    featured: z.boolean(),
    kicker: text,
    lede: text,
    period: text,
    /** Blurb on the home page's small cards. */
    summary: opt(text),
    tags: z.array(text).min(1),
    meta: z.object({ role: text, when: text, context: text, stack: text }),
    /** Optional: not every case study has these sections; empty ones are not rendered. */
    problem: opt(text),
    built: z.array(text).min(1),
    learned: opt(text),
    next: opt(text),
    links: z.array(z.object({ label: text, url: z.url(), primary: z.boolean().default(false) })).min(1),
    stats: opt(z.array(z.object({ value: text, label: text }))),
    diagram: opt(z.enum(DIAGRAM_NAMES)),
    diagramCaption: opt(text),
    cover: opt(img),
    gallery: opt(z.array(z.object({ image: img, caption: opt(z.string()) }))),
    demoUrl: opt(z.url()),
    /** Markdown. Rendered after the problem; when present, the diagram follows it. */
    body: opt(z.string()),
    /** Set by `npm run process`. */
    ogImage: opt(z.string()),
  });

export const makeBlogSchema = <I extends z.ZodType>(img: I) =>
  z.object({
    title: text,
    date: z.coerce.date(),
    summary: text,
    tags: z.array(text).default([]),
    draft: z.boolean().default(true),
    cover: opt(img),
    /** Minutes, set by `npm run process`. */
    readingTime: opt(z.number().int().positive()),
    /** Set by `npm run process`. */
    ogImage: opt(z.string()),
  });
