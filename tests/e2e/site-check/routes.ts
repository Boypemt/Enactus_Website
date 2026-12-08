/** Where the crawl starts. */
export interface Seed {
  route: string;
  /**
   * A route that is allowed not to exist yet: a miss is a warning rather than
   * an error. Every seed is now built — /en/ shipped with task 05
   * (docs/prompts/05-i18n-layout.md) — so nothing sets it, and a missing
   * English home page fails the check. Keep the flag for the next locale or
   * section that is added before its pages exist.
   */
  optionalUntilBuilt: boolean;
}

export const SEEDS: Seed[] = [
  { route: '/', optionalUntilBuilt: false },
  { route: '/en/', optionalUntilBuilt: false },
  // Nothing links to the styleguide on purpose: it is noindex and internal.
  // Seed it anyway, because it is a real page the team opens on a phone, and
  // without a link the crawler would never reach it.
  { route: '/styleguide', optionalUntilBuilt: false },
];

/** Visited on purpose: it must answer 404 and render the 404 page. */
export const NOT_FOUND_PROBE = '/this-page-does-not-exist';

/** The site uses trailingSlash: 'never', so `/en/` and `/en` are one route. */
export function normaliseRoute(pathname: string): string {
  if (pathname === '' || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/** File extensions that are assets, not pages: link-check them, don't crawl them. */
const ASSET_EXTENSION =
  /\.(png|jpe?g|gif|svg|avif|webp|ico|pdf|zip|mp4|webm|woff2?|ttf|otf|css|js|mjs|json|xml|txt|webmanifest)$/i;

export function isAssetPath(pathname: string): boolean {
  return ASSET_EXTENSION.test(pathname);
}

export interface ResolvedLink {
  /** The absolute URL, for status checking. */
  url: string;
  /** The normalised same-origin route, or null when it is off-site. */
  route: string | null;
  /** True when the target is an asset rather than a page. */
  asset: boolean;
  /** Why the link was not followed, when it was not. */
  skippedBecause?: 'off-site' | 'hash' | 'query' | 'non-http';
}

/**
 * Turn one href into something the crawler can act on, resolved against the
 * page it was found on. Query strings and fragments are deliberately not
 * followed: they are the same page.
 */
export function resolveLink(
  href: string,
  pageUrl: string,
  baseURL: string,
): ResolvedLink | null {
  let url: URL;
  try {
    url = new URL(href, pageUrl);
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { url: url.href, route: null, asset: false, skippedBecause: 'non-http' };
  }

  const base = new URL(baseURL);
  if (url.host !== base.host) {
    return { url: url.href, route: null, asset: false, skippedBecause: 'off-site' };
  }

  const asset = isAssetPath(url.pathname);
  const route = normaliseRoute(url.pathname);

  if (url.hash) {
    return { url: url.href, route: null, asset, skippedBecause: 'hash' };
  }
  if (url.search) {
    return { url: url.href, route: null, asset, skippedBecause: 'query' };
  }

  return { url: url.href, route: asset ? null : route, asset };
}

/** `/` becomes `home`, `/en/about` becomes `en-about`. */
export function routeToSlug(route: string): string {
  const trimmed = route.replace(/^\/+|\/+$/g, '');
  if (trimmed === '') return 'home';
  return trimmed.replace(/\//g, '-').replace(/[^a-zA-Z0-9._-]/g, '_');
}

/** Thai is the default at `/`; English lives under `/en/`. */
export function localeForRoute(route: string): 'th' | 'en' {
  return route === '/en' || route.startsWith('/en/') ? 'en' : 'th';
}
