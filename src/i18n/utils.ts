/**
 * Everything the site needs to know about its two languages: the string table,
 * the locale of the page being rendered, and how to build a path in the other
 * language.
 *
 * Thai is the site's language and is served unprefixed from `/`; English lives
 * under `/en/`. That is `prefixDefaultLocale: false` in astro.config.mjs, and
 * the sitemap in docs/PROJECT_BRIEF.md.
 *
 * This module is deliberately a plain `.ts` file with no Astro import: the
 * locale comes from a URL, not from `Astro.currentLocale`, so every function
 * here is callable from a unit test, from another `.ts` file and from a
 * component alike. In a component the call is `getLocale(Astro.url)`.
 *
 * The table holds UI chrome — the words the site's own frame has to say. Page
 * copy lives in `src/content/` and `src/data/` (CLAUDE.md golden rule 2), and
 * every string here also appears in the Global table of docs/CONTENT.md.
 */
// The `with { type: 'json' }` attribute is what lets plain Node load this
// module: Vite does not need it, but the Playwright suite imports this file
// directly (see tests/e2e/support/pages.ts) and Node's ESM loader refuses a
// JSON import without it.
import en from './en.json' with { type: 'json' };
import th from './th.json' with { type: 'json' };

export const locales = ['th', 'en'] as const;

export type Locale = (typeof locales)[number];

/** Thai is the site's default, served at `/`. */
export const defaultLocale: Locale = 'th';

/**
 * The full BCP-47 tag each language is published under. `th` alone does not
 * say which country's Thai this is, and the three places that have to name a
 * language to a machine — the sitemap's hreflang, `og:locale` and the web
 * manifest — all want the long form.
 *
 * `og:locale` writes it with an underscore (`th_TH`), which is why that one
 * goes through `ogLocale()` rather than being written out a second time.
 */
export const localeTags: Record<Locale, string> = {
  th: 'th-TH',
  en: 'en-US',
};

/** The same tag in the shape Facebook's og:locale wants. */
export function ogLocale(locale: Locale): string {
  return localeTags[locale].replace('-', '_');
}

/** Every language except the one given: what og:locale:alternate lists. */
export function otherLocales(locale: Locale): Locale[] {
  return locales.filter((candidate) => candidate !== locale);
}

/** Every key in the table. Adding one to th.json requires it in en.json too. */
export type StringKey = keyof typeof th;

/**
 * Typed as Record<Locale, Record<StringKey, string>> on purpose: if en.json
 * is missing a key that th.json has, or has one th.json does not, this line
 * fails `astro check`. That is the "every UI string exists in both" rule from
 * CLAUDE.md, enforced rather than remembered.
 */
const tables: Record<Locale, Record<StringKey, string>> = { th, en };

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'th' || value === 'en';
}

/** Look a UI string up. */
export function t(locale: Locale, key: StringKey): string {
  return tables[locale][key];
}

/**
 * A `t` bound to one locale, for a component that has already worked out which
 * language it is rendering: `const t = useT(locale)`, then `t('nav.home')`.
 * A key that is not in th.json is a type error, not a blank on the page.
 */
export function useT(locale: Locale): (key: StringKey) => string {
  return (key) => tables[locale][key];
}

/** Accepts the `URL` from `Astro.url` or a bare path such as `/en/about`. */
export type PathLike = URL | string;

function pathnameOf(url: PathLike): string {
  if (typeof url !== 'string') return url.pathname;
  try {
    return new URL(url).pathname;
  } catch {
    // Not an absolute URL, so it is already a path.
    return url;
  }
}

/**
 * The locale of a page, read from its path: anything under `/en/` is English
 * and everything else is Thai. `undefined` is accepted so a component can pass
 * `Astro.url` without guarding — in the Container API there may be no request.
 */
export function getLocale(url: PathLike | undefined): Locale {
  if (url === undefined) return defaultLocale;
  const first = pathnameOf(url)
    .split('/')
    .find((segment) => segment !== '');
  // `/th/...` is not a route: Thai has no prefix, so it falls through to the
  // default here and 404s in the build, which is the honest answer.
  return isLocale(first) && first !== defaultLocale ? first : defaultLocale;
}

/**
 * Strip any locale prefix and the trailing slash, so every path is in one
 * shape before anything is done to it. `/en/about/` and `/about` both become
 * `/about`; `/en` becomes `/`.
 */
export function canonicalPath(path: string): string {
  const absolute = path.startsWith('/') ? path : `/${path}`;
  const trimmed = absolute.replace(/\/+$/, '');
  if (trimmed === '') return '/';

  for (const locale of locales) {
    if (locale === defaultLocale) continue;
    if (trimmed === `/${locale}`) return '/';
    // The prefix is `/` + the code, so 1 + its length is where the rest starts.
    if (trimmed.startsWith(`/${locale}/`)) return trimmed.slice(1 + locale.length);
  }

  return trimmed;
}

/**
 * The path a page lives at in one language. It is idempotent and works from a
 * path in either language, so a caller never has to strip a prefix first.
 *
 * The site is `trailingSlash: 'never'`, so the English home page is `/en` and
 * not `/en/`.
 */
export function localizePath(path: string, locale: Locale): string {
  const canonical = canonicalPath(path);
  if (locale === defaultLocale) return canonical;
  return canonical === '/' ? `/${locale}` : `/${locale}${canonical}`;
}

/**
 * The same page in the other language — what the language switcher links to.
 * Switching language never sends anyone back to the home page.
 */
export function switchLocalePath(currentUrl: PathLike, targetLocale: Locale): string {
  return localizePath(pathnameOf(currentUrl), targetLocale);
}

/**
 * Thailand counts years in the Buddhist era: พ.ศ. = ค.ศ. + 543. docs/CONTENT.md
 * writes Thai years that way (2568) and English years as 2025, so a date in a
 * content collection can be stored once and shown correctly in both.
 */
const BUDDHIST_ERA_OFFSET = 543;

/**
 * The Common Era year of a date. Dates in content collections are written
 * `2025-06-07` and parse as UTC midnight, so the year is read in UTC: reading
 * it locally would show the year before for a 1 January date west of
 * Greenwich.
 */
function commonEraYear(date: Date | string): number {
  if (typeof date === 'string') {
    const yearOnly = /^\s*(-?\d{4})/.exec(date);
    if (yearOnly) return Number(yearOnly[1]);
  }
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`formatYear was given something that is not a date: ${String(date)}`);
  }
  return parsed.getUTCFullYear();
}

/** A year as the reader of that language expects it: 2568 in Thai, 2025 in English. */
export function formatYear(date: Date | string, locale: Locale): string {
  const year = commonEraYear(date);
  return String(locale === 'th' ? year + BUDDHIST_ERA_OFFSET : year);
}

/**
 * The locale tags the date formatters use. Thai asks ICU for the Buddhist
 * calendar, so the year comes out 2568 without any arithmetic here. English
 * uses en-GB because it writes the day first, like the dates in
 * docs/CONTENT.md; its three-letter month is "Sept" rather than "Sep", which
 * is correct British English.
 */
const DATE_LOCALE: Record<Locale, string> = { th: 'th-TH-u-ca-buddhist', en: 'en-GB' };

function toDate(date: Date | string): Date {
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`not a date: ${String(date)}`);
  }
  return parsed;
}

/**
 * A full date: "26 ก.ย. 2568" / "26 Sept 2025".
 *
 * Everything is formatted in UTC. Content dates are written as plain days
 * (`2025-09-26`) and parse as UTC midnight, so formatting them in the
 * machine's own zone would show the day before anywhere west of Greenwich.
 */
export function formatDate(date: Date | string, locale: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(toDate(date));
}

/** A month and a year: "มี.ค. 2568" / "Mar 2025", for a date with no day. */
export function formatMonthYear(date: Date | string, locale: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(toDate(date));
}

/**
 * Which key holds a language's own name. The switcher shows the short form and
 * announces the full one, and this map keeps those keys typed rather than
 * built by string concatenation.
 */
export const languageLabelKey: Record<Locale, StringKey> = {
  th: 'lang.th',
  en: 'lang.en',
};

export const languageNameKey: Record<Locale, StringKey> = {
  th: 'lang.th.full',
  en: 'lang.en.full',
};
