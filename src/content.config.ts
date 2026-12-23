import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: z.object({
    preview: z
      .object({
        category: z.string(),
        figure: z.string(),
        summary: z.string(),
        recording: z.object({ file: z.string(), poster: z.string(), caption: z.string() }).optional(),
      })
      .optional(),
    architecture: z.object({ nodes: z.array(z.string()).length(3), reply: z.string() }).optional(),
    course: z.object({ category: z.string(), summary: z.string() }).optional(),
    order: z.number().int().positive(),
    title: z.string(),
    category: z.string(),
    description: z.string(),
    stack: z.string(),
    links: z.array(z.object({ label: z.string(), href: z.string() })),
    flow: z.array(z.string()),
    sections: z.array(z.object({ heading: z.string(), body: z.string() })).min(1),
  }),
});
export const collections = { projects };
