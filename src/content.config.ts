import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { makeBlogSchema, makeProjectSchema } from './content/schemas';
import { projectsLoader } from './content/projects-loader';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) => makeBlogSchema(image()),
});

const projects = defineCollection({
  loader: projectsLoader(),
  schema: ({ image }) =>
    makeProjectSchema(image()).refine(
      p => p.diagram === undefined || p.diagramCaption !== undefined,
      { message: 'diagramCaption is required when diagram is set', path: ['diagramCaption'] },
    ),
});

export const collections = { blog, projects };
