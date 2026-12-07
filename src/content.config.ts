import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Both collections are edited through the admin panel (public/admin/config.yml) — keep the two
// schemas in sync.

const testimonials = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/testimonials' }),
  schema: z.object({
    name: z.string(),
    location: z.string().default(''),
    service: z.string().default(''),
    quote: z.string(),
    date: z.coerce.date().nullable().optional(),
    published: z.boolean().default(true),
  }),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedDate: z.coerce.date().nullable().optional(),
    coverImage: z.string().nullable().optional(),
    published: z.boolean().default(false),
  }),
});

export const collections = { testimonials, caseStudies };
