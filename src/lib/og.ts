/**
 * Where a page's share card lives.
 *
 * This file holds no Node imports on purpose: the head of every page calls
 * `ogImagePath`, so it has to be as cheap to load as any other helper. The
 * painting is in src/lib/og-image.ts, which only the build endpoint imports.
 */
import { canonicalPath, defaultLocale, type Locale } from '../i18n/utils';

/**
 * The size every scraper crops to — Facebook, LINE and X all want 1.91:1 —
 * and therefore the size the cards are painted at. The head publishes these
 * numbers too, because a scraper lays the card out from them before it has
 * fetched the file.
 */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** The home page has no path segment of its own to be named after. */
const HOME_SLUG = 'home';

/**
 * The card for one page: `/og/about.png`, `/og/en/about.png`, `/og/home.png`.
 *
 * It mirrors the page's own URL rather than numbering the cards, so a card
 * that turns up in a server log or a share debugger says which page it is for.
 */
export function ogImagePath(path: string, locale: Locale): string {
  const canonical = canonicalPath(path);
  const slug = canonical === '/' ? HOME_SLUG : canonical.slice(1);
  const prefix = locale === defaultLocale ? '' : `${locale}/`;

  return `/og/${prefix}${slug}.png`;
}

/** The `[...path]` an endpoint receives for that card, without `/og/` or `.png`. */
export function ogRouteParam(path: string, locale: Locale): string {
  return ogImagePath(path, locale).slice('/og/'.length, -'.png'.length);
}
