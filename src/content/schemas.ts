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
    summary: text.optional(),
    tags: z.array(text).min(1),
    meta: z.object({ role: text, when: text, context: text, stack: text }),
    /** Optional: not every case study has these sections; empty ones are not rendered. */
    problem: text.optional(),
    built: z.array(text).min(1),
    learned: text.optional(),
    next: text.optional(),
    links: z.array(z.object({ label: text, url: z.url(), primary: z.boolean().default(false) })).min(1),
    stats: z.array(z.object({ value: text, label: text })).optional(),
    diagram: z.enum(DIAGRAM_NAMES).optional(),
    diagramCaption: text.optional(),
    cover: img.optional(),
    gallery: z.array(z.object({ image: img, caption: z.string().optional() })).optional(),
    demoUrl: z.url().optional(),
    /** Markdown. Rendered after the problem; when present, the diagram follows it. */
    body: z.string().optional(),
    /** Set by `npm run process`. */
    ogImage: z.string().optional(),
  });

export const makeBlogSchema = <I extends z.ZodType>(img: I) =>
  z.object({
    title: text,
    date: z.coerce.date(),
    summary: text,
    tags: z.array(text).default([]),
    draft: z.boolean().default(true),
    cover: img.optional(),
    /** Minutes, set by `npm run process`. */
    readingTime: z.number().int().positive().optional(),
    /** Set by `npm run process`. */
    ogImage: z.string().optional(),
  });
