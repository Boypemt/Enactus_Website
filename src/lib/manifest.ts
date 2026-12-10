/**
 * The web manifest: what a phone is told when someone adds the site to their
 * home screen.
 *
 * It is one file, in Thai, because a manifest has one `lang` and Thai is the
 * site's language. The icons are the leaf, built by src/lib/icons.ts.
 */
import { defaultLocale, localeTags, t } from '../i18n/utils';
import { THEME_COLOR } from './theme';

/** The sizes the manifest offers. 192 is the home-screen icon; 512 is the splash. */
export const APP_ICON_SIZES = [192, 512] as const;

export function appIconPath(size: number): string {
  return `/icon-${size}.png`;
}

export function webManifest(): Record<string, unknown> {
  return {
    name: t(defaultLocale, 'site.name'),
    short_name: t(defaultLocale, 'site.name'),
    description: t(defaultLocale, 'site.tagline'),
    lang: localeTags[defaultLocale],
    start_url: '/',
    scope: '/',
    /**
     * The site is a site, not an app: it is read, and the reader needs the
     * address bar to see where they are and to share a link. `minimal-ui`
     * keeps that, where `standalone` would hide it.
     */
    display: 'minimal-ui',
    theme_color: THEME_COLOR,
    background_color: THEME_COLOR,
    icons: APP_ICON_SIZES.map((size) => ({
      src: appIconPath(size),
      sizes: `${size}x${size}`,
      type: 'image/png',
    })),
  };
}
