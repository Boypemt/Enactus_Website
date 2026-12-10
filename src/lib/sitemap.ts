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

/** What @astrojs/sitemap writes, and the only file robots.txt has to name. */
export const SITEMAP_INDEX = 'sitemap-index.xml';

/**
 * The body of /robots.txt.
 *
 * It allows everything. The styleguide is kept out of the sitemap but not
 * disallowed here on purpose: a crawler that is told not to fetch a page can
 * never read the `noindex` on it, so the page can still turn up in results as
 * a bare URL. Letting the crawler in and telling it not to keep the page is
 * what actually removes it.
 *
 * The sitemap line has to be an absolute URL — that is the one place in
 * robots.txt where a path is not allowed — so it is built from `site` in
 * astro.config.mjs rather than typed out again.
 */
export function robotsTxt(site: URL | string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL(SITEMAP_INDEX, site).href}`,
    '',
  ].join('\n');
}
