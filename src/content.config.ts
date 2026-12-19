import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Test builds read fixture posts so fixtures never ship with the real site.
const base = process.env.TEST_FIXTURES === '1' ? './tests/fixtures/blog' : './src/content/blog';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
