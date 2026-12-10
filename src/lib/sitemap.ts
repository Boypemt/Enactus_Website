/**
 * What the sitemap publishes, kept out of astro.config.mjs so it can be
 * tested. The config holds the wiring; the decision about which pages a search
 * engine is invited to is here.
 */
import { locales, type Locale } from '../i18n/utils';

/**
 * Pages that exist for the team, not for readers. These are also `noindex`:
 * the meta tag asks a crawler that has found the page not to keep it, and
 * leaving the page out of the sitemap means we never invited it in.
 *
 * The 404 page is not listed because Astro's sitemap already leaves it out.
 */
export const PRIVATE_PAGES = ['/styleguide'];

/**
 * The hreflang tag each language is published under. Astro's i18n config needs
 * the path segment (`th`); a sitemap and a search engine want the full BCP-47
 * tag, because `th` alone does not say which country's Thai this is.
 */
export const LOCALE_TAGS: Record<Locale, string> = {
  th: 'th-TH',
  en: 'en-US',
};

/** Astro hands the filter a full URL, not a path. */
export function isPublicPage(url: string): boolean {
  const { pathname } = new URL(url);
  const path = pathname.replace(/\/$/, '');

  return !PRIVATE_PAGES.some(
    (privatePath) =>
      path === privatePath ||
      locales.some((locale) => path === `/${locale}${privatePath}`),
  );
}
