/**
 * Every page on the site, in both languages, with the heading it must show.
 *
 * Task 02b's crawler finds pages by following links, which is the right way to
 * notice a page nobody meant to publish. This table is the other half of the
 * same question: the crawler asks "does every page that exists work?", and this
 * asks "does every page that should exist show the right heading?". A page that
 * silently lost its h1 — or, worse, showed the Thai heading on the English
 * route — passes a crawl and fails here.
 *
 * Nothing here is typed out by hand. The six fixed pages come from
 * `src/data/routes.ts`, the same table the pages render from, and the project
 * pages come from the content collection's own frontmatter. A heading written
 * twice is a heading that can disagree with itself (CLAUDE.md golden rule 2),
 * so the test reads the data instead of repeating it.
 *
 * The frontmatter is read with a small regex rather than through
 * `astro:content`: that module only exists inside an Astro build, and a
 * Playwright test runs in plain Node.
 */
import fs from 'node:fs';
import path from 'node:path';

import { SITE_ROUTES } from '../../../src/data/routes';
import { isLocale, localizePath, locales, type Locale } from '../../../src/i18n/utils';
import { repoRoot } from '../site-check/paths';

export interface ExpectedPage {
  /** The path as served, e.g. `/about` or `/en/projects/whywaste`. */
  route: string;
  locale: Locale;
  /** The text the page's single `h1` must hold. */
  h1: string;
  /** Where that text is written down, so a failure says what to go and fix. */
  source: string;
}

const projectsDir = path.join(repoRoot, 'src', 'content', 'projects');

/** The text between the opening and closing `---` of a content file. */
function frontmatterOf(file: string): string {
  const text = fs.readFileSync(file, 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match?.[1]) {
    throw new Error(`${file} has no frontmatter block`);
  }
  return match[1];
}

/**
 * One top-level frontmatter field. `^` anchors to the start of a line, so a
 * nested key such as `community.name`, which is indented, is never matched by
 * mistake.
 */
function field(block: string, name: string, file: string): string {
  const match = new RegExp(String.raw`^${name}:[ \t]*(.+)$`, 'm').exec(block);
  if (!match?.[1]) {
    throw new Error(`${file} has no top-level \`${name}:\` in its frontmatter`);
  }
  // Frontmatter may quote a value; the page renders it without the quotes.
  return match[1].trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
}

/** The pages in the route table: home, about, projects, achievements, join, contact. */
function fixedPages(): ExpectedPage[] {
  return locales.flatMap((locale) =>
    SITE_ROUTES.map((route) => ({
      route: localizePath(route.path, locale),
      locale,
      h1: route.h1[locale],
      source: `src/data/routes.ts, the ${route.path} row`,
    })),
  );
}

/** One page per file in the projects collection: its h1 is the project's title. */
function projectPages(): ExpectedPage[] {
  const files = fs
    .readdirSync(projectsDir)
    .filter((name) => name.endsWith('.md') || name.endsWith('.mdx'))
    .sort();

  return files.map((name) => {
    const file = path.join(projectsDir, name);
    const block = frontmatterOf(file);
    const locale = field(block, 'locale', file);
    if (!isLocale(locale)) {
      throw new Error(`src/content/projects/${name} has an unknown locale: ${locale}`);
    }

    const slug = field(block, 'slug', file);
    return {
      route: localizePath(`/projects/${slug}`, locale),
      locale,
      h1: field(block, 'title', file),
      source: `src/content/projects/${name}`,
    };
  });
}

/**
 * The pages the smoke and flow tests walk. The styleguide is left out on
 * purpose: it is an internal, noindex page with no route row and no single
 * subject, and the crawler already visits it.
 */
export const EXPECTED_PAGES: ExpectedPage[] = [...fixedPages(), ...projectPages()];

export function pagesIn(locale: Locale): ExpectedPage[] {
  return EXPECTED_PAGES.filter((page) => page.locale === locale);
}
