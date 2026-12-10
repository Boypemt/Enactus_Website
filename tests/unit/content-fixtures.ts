/**
 * The content files, read from disk and shaped like the entries Astro's
 * loaders produce.
 *
 * Astro's content store only exists inside a build, so `getCollection()`
 * returns nothing under Vitest. Reading the files here lets the tests put the
 * **real data** through the **real localisers** in src/lib/content.ts; the
 * only thing not covered is Astro's own loading, which is Astro's to test.
 *
 * The loaders are deliberately literal, including a frontmatter reader that
 * understands only the shapes these two markdown files use. A parser that
 * handled all of YAML would be a second implementation to keep right; this
 * one fails loudly the moment a file stops matching what it expects.
 */
import fs from 'node:fs';
import path from 'node:path';

import type { Locale } from '../../src/i18n/utils';
import {
  localiseAwards,
  localiseProject,
  sourceIndex,
  type AwardEntry,
  type Project,
  type ProjectEntry,
  type SourceEntry,
  type TimelineEntry,
} from '../../src/lib/content';

export const contentDir = path.join(process.cwd(), 'src/content');

const readJson = (relative: string): unknown =>
  JSON.parse(fs.readFileSync(path.join(contentDir, relative), 'utf8'));

/** `{ id, ...rest }` is how Astro's file loader splits an entry. */
function asEntries<T>(rows: unknown): { id: string; data: T }[] {
  if (!Array.isArray(rows)) throw new Error('expected an array of entries');
  return rows.map((row) => {
    const { id, ...data } = row as { id: string } & Record<string, unknown>;
    if (typeof id !== 'string' || id === '') throw new Error('an entry has no id');
    return { id, data: { id, ...data } as T };
  });
}

/** A `reference()` is `{ collection, id }` once zod has parsed it. */
const toRefs = (ids: unknown): { id: string }[] =>
  (ids as string[]).map((id) => ({ id }));

export function sourceEntries(): SourceEntry[] {
  return asEntries<SourceEntry['data']>(readJson('sources.json'));
}

export function awardFiles(): string[] {
  return fs
    .readdirSync(path.join(contentDir, 'awards'))
    .filter((name) => name.endsWith('.json'))
    .sort();
}

export function awardEntries(): AwardEntry[] {
  return awardFiles().map((name) => {
    const raw = readJson(path.join('awards', name)) as Record<string, unknown>;
    return {
      // The glob loader takes the entry id from the filename.
      id: name.replace(/\.json$/, ''),
      data: {
        ...raw,
        date: new Date(raw.date as string),
        sources: toRefs(raw.sources),
        verifiedOutcome: raw.verifiedOutcome === true,
      } as AwardEntry['data'],
    };
  });
}

export function timelineEntries(): TimelineEntry[] {
  return asEntries<Record<string, unknown>>(readJson('timeline.json')).map((entry) => ({
    id: entry.id,
    data: {
      ...entry.data,
      sources: toRefs(entry.data.sources),
    } as TimelineEntry['data'],
  }));
}

/**
 * One project, localised through the real localisers, the way a page gets it.
 *
 * Four of the test files need a `Project` to render, and building one means
 * resolving its sources and its awards first. That is the same twelve lines
 * every time, so it lives here.
 */
export function projectFor(slug: string, locale: Locale): Project {
  const index = sourceIndex(sourceEntries(), locale);
  const awards = new Map(
    localiseAwards(awardEntries(), index, locale).map((award) => [award.id, award]),
  );
  const entry = projectEntries().find(
    (candidate) => candidate.data.slug === slug && candidate.data.locale === locale,
  );
  if (!entry) throw new Error(`no "${slug}" project in ${locale}`);

  return localiseProject(entry, index, awards, locale);
}

export function projectFiles(): string[] {
  return fs
    .readdirSync(path.join(contentDir, 'projects'))
    .filter((name) => name.endsWith('.md'))
    .sort();
}

/** The text between the two `---` lines. */
export function frontmatterOf(file: string): string {
  const raw = fs.readFileSync(path.join(contentDir, 'projects', file), 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
  if (!match) throw new Error(`${file} has no frontmatter`);
  return match[1];
}

/** The body after the frontmatter. */
export function bodyOf(file: string): string {
  const raw = fs.readFileSync(path.join(contentDir, 'projects', file), 'utf8');
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

interface Scalar {
  key: string;
  value: string;
}

/** `key: 'value'` or `key: value`, with the quotes taken off. */
function scalars(block: string, indent: string): Scalar[] {
  const rows: Scalar[] = [];
  for (const line of block.split('\n')) {
    // Spelled without a backslash escape on purpose: this pattern is built
    // from a template literal, where `\w` would be read as a plain `w`.
    const match = new RegExp(`^${indent}([A-Za-z][A-Za-z0-9_]*):[ ]?(.*)$`).exec(line);
    if (!match || match[2] === '') continue;
    const value = match[2].trim();
    const unquoted =
      (value.startsWith("'") && value.endsWith("'")) ||
      (value.startsWith('"') && value.endsWith('"'))
        ? value.slice(1, -1)
        : value;
    rows.push({ key: match[1], value: unquoted });
  }
  return rows;
}

/** The items of a `key:` block that is a list of `  - value` lines. */
export function listUnder(block: string, key: string): string[] {
  const lines = block.split('\n');
  const start = lines.findIndex((line) => line.trimEnd() === `${key}:`);
  if (start === -1) return [];

  const items: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const match = /^ {2}- (.+)$/.exec(line);
    if (!match) break;
    items.push(match[1].trim());
  }
  return items;
}

/** The `key:` block that is a nested map of two-space-indented scalars. */
export function mapUnder(block: string, key: string): Record<string, string> {
  const lines = block.split('\n');
  const start = lines.findIndex((line) => line.trimEnd() === `${key}:`);
  if (start === -1) return {};

  const nested: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (!line.startsWith('  ') || line.trim() === '') break;
    nested.push(line);
  }
  return Object.fromEntries(
    scalars(nested.join('\n'), '  ').map(({ key: k, value }) => [k, value]),
  );
}

/** The top-level scalars of a frontmatter block. */
export function topLevel(block: string): Record<string, string> {
  return Object.fromEntries(scalars(block, '').map(({ key, value }) => [key, value]));
}

export function projectEntries(): ProjectEntry[] {
  return projectFiles().map((file) => {
    const block = frontmatterOf(file);
    const top = topLevel(block);
    const community = mapUnder(block, 'community');
    const awards = listUnder(block, 'awards');
    const sources = listUnder(block, 'sources');

    return {
      id: file.replace(/\.md$/, ''),
      data: {
        slug: top.slug,
        locale: top.locale as 'th' | 'en',
        title: top.title,
        year: top.year,
        status: top.status as 'active' | 'completed' | 'planned',
        summary: top.summary,
        problem: top.problem,
        approach: top.approach,
        community: {
          name: community.name,
          province: community.province,
          ...(community.district === undefined ? {} : { district: community.district }),
          ...(community.subDistrict === undefined
            ? {}
            : { subDistrict: community.subDistrict }),
          ...(community.area === undefined ? {} : { area: community.area }),
        },
        ...(awards.length === 0 ? {} : { awards: toRefs(awards) }),
        sources: toRefs(sources),
      },
    };
  });
}
