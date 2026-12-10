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
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
// `import { z } from 'astro:content'` is deprecated in Astro 7 and goes away
// in 8. `astro/zod` is the same zod, re-exported by the package we already
// depend on, so this adds nothing to the stack.
import { z } from 'astro/zod';

import { locales } from './i18n/utils';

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

/**
 * Words that claim a win. docs/CONTENT.md is explicit about the one case this
 * exists for: the result of the Enactus World Cup 2025 round the team reached
 * is not public, and the site must not imply that the team won it.
 *
 * The schema is where that belongs rather than a review checklist, because a
 * reviewer can miss a word and a build cannot.
 */
const CLAIMS_A_WIN = /ชนะ|คว้าแชมป์|\bwon\b|\bwins\b|\bwinner\b|\bchampion\b/i;

/**
 * The awards and the stages the team has reached, one JSON file per award.
 * The entry id is the filename, and each file repeats it so the two cannot
 * drift apart unnoticed — a unit test checks they match.
 *
 * `date` is the single day the site sorts and dates by; `eventDates` is the
 * span as the reader should see it, because an exposition runs over two days
 * and the award is not a two-day thing.
 */
const awards = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/awards' }),
  schema: z
    .object({
      id: z.string().min(1),
      /** ISO. Coerced to a Date so sorting and formatYear() both just work. */
      date: z.coerce.date(),
      /**
       * Breaks a tie between awards given on the same day: lower first.
       *
       * Two awards from one ceremony share a date, and the order they then
       * fall into is whatever the loader happened to read first — which put
       * the Platinum award, the one with the grant, under the regional one.
       * It is only a tie-breaker: the date still decides, and an award
       * without an `order` sorts after the ones that have it.
       */
      order: z.number().int().positive().optional(),
      eventDates: bilingual.optional(),
      event: bilingual,
      place: bilingual,
      result: bilingual,
      /**
       * The result in a few words, for a badge. `result` is a sentence,
       * because the achievements page needs the whole claim; a badge beside a
       * project title has room for a label and nothing more. Optional: a badge
       * falls back to the full result, so an award without one still shows.
       */
      shortLabel: bilingual.optional(),
      grant: bilingual.optional(),
      /** At least one: golden rule 8 — a claim without a source is not shown. */
      sources: z.array(reference('sources')).min(1),
      /** The slug of the project this award is for, where there is one. */
      projectId: z.string().min(1).optional(),
      /** Anything a reader would otherwise assume. Shown next to the result. */
      outcomeNote: bilingual.optional(),
      /**
       * Set this only when a published source says the team won. Until then
       * the refine below refuses any result text that claims a win.
       */
      verifiedOutcome: z.boolean().default(false),
    })
    .refine(
      (award) =>
        award.verifiedOutcome ||
        !CLAIMS_A_WIN.test(`${award.result.th} ${award.result.en}`),
      {
        error:
          'this result claims a win. Set verifiedOutcome: true only with a published source that says so (docs/CONTENT.md: the World Cup round result is not public).',
        path: ['result'],
      },
    )
    /**
     * The short label is the same claim with fewer words, so it is held to
     * the same rule. Shortening is exactly where "represented Thailand"
     * would quietly become "won".
     */
    .refine(
      (award) =>
        award.verifiedOutcome ||
        award.shortLabel === undefined ||
        !CLAIMS_A_WIN.test(`${award.shortLabel.th} ${award.shortLabel.en}`),
      {
        error:
          'this short label claims a win. Set verifiedOutcome: true only with a published source that says so (docs/CONTENT.md: the World Cup round result is not public).',
        path: ['shortLabel'],
      },
    ),
});

/**
 * The projects, as markdown with frontmatter — one file per language,
 * `whywaste.th.md` and `whywaste.en.md`, paired by their `slug`. One file per
 * language rather than one file with `{ th, en }` everywhere, because a
 * project has a body a writer will want to write in prose, and prose does not
 * fit in a frontmatter object.
 *
 * Fields are plain strings here for the same reason: the file already knows
 * which language it is. `locale` says so explicitly so a query can filter on
 * it without parsing the filename, and a unit test checks the two halves agree
 * on slug and awards.
 *
 * Absent beats empty (golden rule 1): `results` and `images` stay out of the
 * frontmatter entirely until the team sends real numbers and photos, so a
 * component can skip the block rather than render a blank one.
 */
const projects = defineCollection({
  /**
   * `generateId` is not decoration. The glob loader uses `data.slug` as the
   * entry id when the frontmatter has one, so without this both language
   * files claim the id `whywaste`, one of them silently wins, and the other
   * language loses the project — which is exactly what happened to the
   * English home page before this line existed. The id pairs the slug with
   * the locale, which is the thing that is actually unique.
   */
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
    generateId: ({ data }) => `${String(data.slug)}.${String(data.locale)}`,
  }),
  schema: ({ image }) =>
    z.object({
      /** Shared by the two language files, and the URL segment. */
      slug: z.string().min(1),
      locale: z.enum(locales),
      title: z.string().min(1),
      /** As the reader of this language counts years: 2568 in th, 2025 in en. */
      year: z.string().regex(/^\d{4}$/, 'a year is four digits'),
      status: z.enum(['active', 'completed', 'planned']),
      summary: z.string().min(1),
      problem: z.string().min(1),
      approach: z.string().min(1),
      community: z.object({
        name: z.string().min(1),
        /**
         * ⚠️ TEAM (CONTENT_GAPS.md item 8): the sub-district is left out
         * while sources disagree between ต.บ้านซาง and ต.ขี้เหล็ก. It is a
         * field so the answer has somewhere to go, not a blank to render.
         */
        subDistrict: z.string().min(1).optional(),
        district: z.string().min(1).optional(),
        province: z.string().min(1),
        /**
         * The place in the short form a Thai reader writes it in, for the
         * facts row: "อ.แม่ริม จ.เชียงใหม่", "Mae Rim, Chiang Mai". It is a
         * field of its own because Thai cannot be shortened by cutting a
         * string: "อำเภอ" → "อ." is an abbreviation, not a prefix to slice,
         * and English wants a comma where Thai wants a space. The community
         * block shows the full name and the full place.
         */
        area: z.string().min(1).optional(),
      }),
      /** A number on the site cannot exist without a source (golden rule 8). */
      results: z
        .array(
          z.object({
            value: z.string().min(1),
            label: z.string().min(1),
            source: reference('sources'),
          }),
        )
        .optional(),
      images: z
        .array(
          z.object({
            src: image(),
            /** In this file's language, describing what is happening. */
            alt: z.string().min(1),
          }),
        )
        .optional(),
      awards: z.array(reference('awards')).optional(),
      sources: z.array(reference('sources')).min(1),
    }),
});

/**
 * "Our journey": the team's dated milestones, shown on the about page.
 *
 * `date` allows month precision (`2025-03`) as well as a full day, because
 * docs/CONTENT.md dates two of the three to a month only. Writing
 * `2025-03-01` would invent a day nobody has told us, so the format carries
 * how precise the source actually is, and src/lib/content.ts formats each one
 * to the precision it has.
 */
const timeline = defineCollection({
  loader: file('src/content/timeline.json'),
  schema: z.object({
    /** YYYY-MM or YYYY-MM-DD. Also what the list is sorted by. */
    date: z
      .string()
      .regex(/^\d{4}-\d{2}(-\d{2})?$/, 'a timeline date is YYYY-MM or YYYY-MM-DD'),
    title: bilingual,
    body: bilingual.optional(),
    sources: z.array(reference('sources')).min(1),
  }),
});

export const collections = { sources, awards, projects, timeline };
