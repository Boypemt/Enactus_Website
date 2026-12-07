/**
 * The string table for UI chrome — the few words a primitive has to say by
 * itself, such as the screen-reader note on an external link. Page copy does
 * not belong here; it lives in src/content/ and src/data/ (CLAUDE.md golden
 * rule 2).
 *
 * Routing is not set up yet: that is task 05 (docs/prompts/05-i18n-layout.md).
 * Until then `Astro.currentLocale` is undefined and everything falls back to
 * Thai, which is the default locale anyway. Once task 05 configures i18n in
 * astro.config.mjs, the same `getLocale(Astro)` call starts returning 'en'
 * under /en/ with no change to any component.
 */
import en from './en.json';
import th from './th.json';

export const locales = ['th', 'en'] as const;

export type Locale = (typeof locales)[number];

/** Thai is the site's default, served at `/`. */
export const defaultLocale: Locale = 'th';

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
 * The locale of the page being rendered. Pass the component's `Astro` global.
 * It is typed structurally so this module stays importable from a plain .ts
 * file and from a unit test.
 */
export function getLocale(astro: { currentLocale?: string | undefined }): Locale {
  return isLocale(astro.currentLocale) ? astro.currentLocale : defaultLocale;
}
