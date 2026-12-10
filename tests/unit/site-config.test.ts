/**
 * The two places that know the site's languages are astro.config.mjs and
 * src/i18n/utils.ts. Nothing stops them drifting apart except this file: if a
 * third language is ever added to one of them, a sitemap or a set of hreflang
 * links quietly stops covering the whole site.
 */
import { describe, expect, it } from 'vitest';

import config from '../../astro.config.mjs';
import { defaultLocale, locales } from '../../src/i18n/utils';
import {
  isPublicPage,
  LOCALE_TAGS,
  PRIVATE_PAGES,
  robotsTxt,
  SITEMAP_INDEX,
} from '../../src/lib/sitemap';

const SITE = 'https://enactus-cmu.vercel.app';

describe('astro.config.mjs', () => {
  it('publishes an absolute site URL, which hreflang and og:url need', () => {
    expect(config.site).toMatch(/^https:\/\//);
  });

  it('lists the same locales as the i18n helpers', () => {
    expect(config.i18n?.locales).toEqual([...locales]);
    expect(config.i18n?.defaultLocale).toBe(defaultLocale);
  });

  it('serves Thai from the root', () => {
    expect(config.i18n?.routing).toMatchObject({ prefixDefaultLocale: false });
  });

  it('includes the sitemap integration', () => {
    const names = (config.integrations ?? [])
      .flat(Infinity)
      .map((integration) =>
        integration && 'name' in integration ? integration.name : undefined,
      );

    expect(names).toContain('@astrojs/sitemap');
  });
});

describe('isPublicPage', () => {
  it('publishes a real page in either language', () => {
    expect(isPublicPage(`${SITE}/about`)).toBe(true);
    expect(isPublicPage(`${SITE}/en/about`)).toBe(true);
    expect(isPublicPage(`${SITE}/`)).toBe(true);
  });

  it('keeps the styleguide out, with or without a trailing slash', () => {
    expect(isPublicPage(`${SITE}/styleguide`)).toBe(false);
    expect(isPublicPage(`${SITE}/styleguide/`)).toBe(false);
  });

  it('keeps a private page out in every language', () => {
    for (const path of PRIVATE_PAGES) {
      for (const locale of locales) {
        const prefix = locale === defaultLocale ? '' : `/${locale}`;
        expect(isPublicPage(`${SITE}${prefix}${path}`)).toBe(false);
      }
    }
  });

  it('does not mistake a page that merely starts the same way', () => {
    expect(isPublicPage(`${SITE}/styleguide-notes`)).toBe(true);
  });
});

describe('LOCALE_TAGS', () => {
  it('gives every locale a full BCP-47 tag', () => {
    for (const locale of locales) {
      expect(LOCALE_TAGS[locale]).toMatch(new RegExp(`^${locale}-[A-Z]{2}$`));
    }
  });
});

describe('robotsTxt', () => {
  const body = robotsTxt(SITE);

  it('lets every crawler read every page', () => {
    expect(body).toContain('User-agent: *');
    expect(body).toContain('Allow: /');
    expect(body).not.toContain('Disallow');
  });

  it('points at the sitemap with an absolute URL', () => {
    expect(body).toContain(`Sitemap: ${SITE}/${SITEMAP_INDEX}`);
  });

  it('follows the site it is given rather than a baked-in domain', () => {
    expect(robotsTxt('https://enactus.cmu.ac.th')).toContain(
      `Sitemap: https://enactus.cmu.ac.th/${SITEMAP_INDEX}`,
    );
  });

  it('ends with a newline, as a line-based format should', () => {
    expect(body.endsWith('\n')).toBe(true);
  });
});
