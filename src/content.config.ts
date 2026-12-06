import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { essaySchema, noteSchema, poemSchema } from './lib/schema.mjs';

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.md' }),
  schema: noteSchema,
});

const essays = defineCollection({
  loader: glob({ base: './src/content/essays', pattern: '**/*.md' }),
  schema: essaySchema,
});

const poems = defineCollection({
  loader: glob({ base: './src/content/poems', pattern: '**/*.md' }),
  schema: poemSchema,
});

export const collections = { notes, essays, poems };
