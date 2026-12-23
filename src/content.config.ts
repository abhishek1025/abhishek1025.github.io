import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: z.object({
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
