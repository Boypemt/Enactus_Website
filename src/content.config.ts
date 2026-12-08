/**
 * The content collections. Every fact the site states lives in one of these
 * and is validated at build time, so a page can only ever render data that
 * passed its schema (CLAUDE.md golden rules 1 and 2).
 *
 * All of it comes from docs/CONTENT.md. Nothing is written here that is not
 * in that file, and a value the team has not confirmed is **absent** rather
 * than an empty string — that is what lets a component skip the block instead
 * of rendering a blank field.
 */
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
// `import { z } from 'astro:content'` is deprecated in Astro 7 and goes away
// in 8. `astro/zod` is the same zod, re-exported by the package we already
// depend on, so this adds nothing to the stack.
import { z } from 'astro/zod';

/**
 * A piece of text the site shows in both languages. Written out here once so
 * every schema says it the same way, and so adding a third language later is
 * one change rather than forty.
 */
const bilingual = z.object({
  th: z.string().min(1),
  en: z.string().min(1),
});

/**
 * The news pages and official pages behind every claim on the site. Golden
 * rule 8: an award or a fact appears with a "ที่มา / Source" link to one of
 * these, so a reader can check it.
 *
 * `title` is a short description of the page in the reader's own language, not
 * a translation of the page's own title — it is the text of the ที่มา link,
 * and a Thai reader needs to know what they are about to open. `publisher` is
 * who published it. Both come from the source list in docs/CONTENT.md.
 *
 * The entry id is the `id` in the JSON (S1…S8), because the file loader takes
 * it from there.
 */
const sources = defineCollection({
  loader: file('src/content/sources.json'),
  schema: z.object({
    title: bilingual,
    url: z.url({
      protocol: /^https$/,
      error: 'a source URL must be a full https:// address',
    }),
    publisher: bilingual,
    /** ISO, where docs/CONTENT.md gives a date. Undated pages leave it out. */
    date: z.iso.date().optional(),
  }),
});

export const collections = { sources };
