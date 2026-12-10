import { describe, expect, it } from 'vitest';

import { SITE_ROUTES } from '../../src/data/routes';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import {
  canonicalPath,
  defaultLocale,
  formatDate,
  formatMonthYear,
  formatYear,
  getLocale,
  isLocale,
  languageLabelKey,
  languageNameKey,
  localeTags,
  locales,
  localizePath,
  ogLocale,
  otherLocales,
  switchLocalePath,
  t,
  useT,
  type Locale,
} from '../../src/i18n/utils';

/** The pages in docs/PROJECT_BRIEF.md → Sitemap, as Thai-canonical paths. */
const PATHS = ['/', '/about', '/projects', '/achievements', '/join', '/contact'];

describe('the string tables', () => {
  it('defaults to Thai, which is the site at /', () => {
    expect(defaultLocale).toBe('th');
    expect(locales).toEqual(['th', 'en']);
  });

  it('has the same keys in both tables', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(th).sort());
  });

  it('has no empty string in either table', () => {
    for (const table of [th, en]) {
      for (const [key, value] of Object.entries(table)) {
        expect(value.trim(), key).not.toBe('');
      }
    }
  });

  it('holds every key the Global table of docs/CONTENT.md lists', () => {
    const required = [
      'site.name',
      'site.tagline',
      'nav.home',
      'nav.about',
      'nav.projects',
      'nav.achievements',
      'nav.join',
      'nav.contact',
      'nav.menu',
      'nav.close',
      'a11y.skip',
      'a11y.newTab',
      'source.label',
      'footer.support',
      'footer.disclaimer',
      '404.title',
      '404.body',
      '404.cta',
    ];
    for (const key of required) {
      expect(Object.keys(th), key).toContain(key);
    }
  });

  it('translates every nav label, rather than repeating the Thai', () => {
    const navKeys = Object.keys(th).filter((key) => key.startsWith('nav.'));
    expect(navKeys.length).toBeGreaterThan(5);
    for (const key of navKeys) {
      const thai = th[key as keyof typeof th];
      const english = en[key as keyof typeof en];
      expect(english, key).not.toBe(thai);
    }
  });

  it('looks a string up per locale', () => {
    expect(t('th', 'a11y.newTab')).toBe('(เปิดหน้าต่างใหม่)');
    expect(t('en', 'a11y.newTab')).toBe('(opens in a new tab)');
  });

  it('binds t() to one locale with useT', () => {
    expect(useT('th')('nav.home')).toBe('หน้าแรก');
    expect(useT('en')('nav.home')).toBe('Home');
  });

  it('names each language in both tables', () => {
    for (const locale of locales) {
      expect(t(locale, languageLabelKey.th)).toBe('TH');
      expect(t(locale, languageLabelKey.en)).toBe('EN');
      expect(t(locale, languageNameKey[locale]).trim()).not.toBe('');
    }
  });

  it('recognises only the two locales', () => {
    expect(isLocale('th')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('getLocale', () => {
  it('reads English from the /en/ prefix and Thai from everything else', () => {
    expect(getLocale(new URL('https://example.com/'))).toBe('th');
    expect(getLocale(new URL('https://example.com/about'))).toBe('th');
    expect(getLocale(new URL('https://example.com/en'))).toBe('en');
    expect(getLocale(new URL('https://example.com/en/'))).toBe('en');
    expect(getLocale(new URL('https://example.com/en/about'))).toBe('en');
  });

  it('takes a bare path as well as a URL', () => {
    expect(getLocale('/en/projects')).toBe('en');
    expect(getLocale('/projects')).toBe('th');
  });

  it('is not fooled by a page whose name starts with the locale code', () => {
    expect(getLocale('/english-club')).toBe('th');
    expect(getLocale('/projects/en-route')).toBe('th');
  });

  it('falls back to Thai when there is no request at all', () => {
    expect(getLocale(undefined)).toBe('th');
  });
});

describe('localizePath', () => {
  it('leaves Thai paths unprefixed and prefixes English ones', () => {
    expect(localizePath('/', 'th')).toBe('/');
    expect(localizePath('/', 'en')).toBe('/en');
    expect(localizePath('/about', 'th')).toBe('/about');
    expect(localizePath('/about', 'en')).toBe('/en/about');
  });

  it('is idempotent, so a path may already carry its prefix', () => {
    for (const path of PATHS) {
      for (const locale of locales) {
        const once = localizePath(path, locale);
        expect(localizePath(once, locale), `${path} ${locale}`).toBe(once);
      }
    }
  });

  it('never emits a trailing slash, because the site is trailingSlash: never', () => {
    for (const locale of locales) {
      for (const path of ['/', '/about/', '/en/about/', '/en/']) {
        const result = localizePath(path, locale);
        expect(result === '/' || !result.endsWith('/'), `${path} ${locale}`).toBe(true);
      }
    }
  });

  it('strips the other language, so switching twice returns the original', () => {
    expect(localizePath('/en/about', 'th')).toBe('/about');
    expect(localizePath('/en', 'th')).toBe('/');
  });
});

describe('canonicalPath', () => {
  it('reduces every spelling of a page to one path', () => {
    expect(canonicalPath('/about')).toBe('/about');
    expect(canonicalPath('/about/')).toBe('/about');
    expect(canonicalPath('/en/about')).toBe('/about');
    expect(canonicalPath('/en/about/')).toBe('/about');
    expect(canonicalPath('/en')).toBe('/');
    expect(canonicalPath('/')).toBe('/');
    expect(canonicalPath('')).toBe('/');
  });

  it('adds the leading slash a relative path is missing', () => {
    expect(canonicalPath('about')).toBe('/about');
  });
});

describe('switchLocalePath', () => {
  it('keeps the visitor on the same page', () => {
    for (const path of PATHS) {
      const thai = localizePath(path, 'th');
      const english = localizePath(path, 'en');

      expect(switchLocalePath(`https://example.com${thai}`, 'en')).toBe(english);
      expect(switchLocalePath(`https://example.com${english}`, 'th')).toBe(thai);
    }
  });

  it('is a no-op when the target language is the current one', () => {
    expect(switchLocalePath(new URL('https://example.com/en/join'), 'en')).toBe(
      '/en/join',
    );
    expect(switchLocalePath(new URL('https://example.com/join'), 'th')).toBe('/join');
  });

  it('ignores the query string and the fragment', () => {
    expect(switchLocalePath(new URL('https://example.com/about?x=1#top'), 'en')).toBe(
      '/en/about',
    );
  });
});

describe('formatYear', () => {
  it('counts in the Buddhist era for Thai and the Common Era for English', () => {
    expect(formatYear('2025-06-07', 'th')).toBe('2568');
    expect(formatYear('2025-06-07', 'en')).toBe('2025');
  });

  it('takes a Date as well as a string', () => {
    const date = new Date('2025-09-27T00:00:00Z');
    expect(formatYear(date, 'th')).toBe('2568');
    expect(formatYear(date, 'en')).toBe('2025');
  });

  it('reads the year in UTC, so a 1 January date does not slip back a year', () => {
    expect(formatYear('2025-01-01', 'en')).toBe('2025');
    expect(formatYear(new Date('2025-01-01T00:00:00Z'), 'en')).toBe('2025');
  });

  it('matches the years written in docs/CONTENT.md', () => {
    const pairs: [string, string, string][] = [
      ['1975-01-01', '2518', '1975'],
      ['1995-01-01', '2538', '1995'],
      ['2025-06-07', '2568', '2025'],
    ];
    for (const [date, thai, english] of pairs) {
      expect(formatYear(date, 'th'), date).toBe(thai);
      expect(formatYear(date, 'en'), date).toBe(english);
    }
  });

  it('throws rather than printing NaN when the input is not a date', () => {
    expect(() => formatYear('not a date', 'th')).toThrow();
    expect(() => formatYear(new Date('nonsense'), 'en')).toThrow();
  });
});

describe('the two languages together', () => {
  it('gives every page a path in both, and getLocale agrees with each', () => {
    for (const path of PATHS) {
      for (const locale of locales satisfies readonly Locale[]) {
        const localized = localizePath(path, locale);
        expect(getLocale(localized), localized).toBe(locale);
      }
    }
  });
});

describe('formatDate and formatMonthYear', () => {
  it('writes a full date in the reader’s own era', () => {
    expect(formatDate('2025-09-26', 'th')).toBe('26 ก.ย. 2568');
    expect(formatDate('2025-09-26', 'en')).toBe('26 Sept 2025');
  });

  it('writes a month and year when that is all the source gives', () => {
    expect(formatMonthYear('2025-03', 'th')).toBe('มี.ค. 2568');
    expect(formatMonthYear('2025-03', 'en')).toBe('Mar 2025');
  });

  it('formats in UTC, so a date does not slip back a day', () => {
    // Content dates are plain days and parse as UTC midnight. Read in a zone
    // west of Greenwich they would show the day before.
    expect(formatDate('2025-01-01', 'en')).toBe('1 Jan 2025');
    expect(formatDate(new Date('2025-01-01T00:00:00Z'), 'th')).toBe('1 ม.ค. 2568');
  });

  it('throws rather than printing "Invalid Date"', () => {
    expect(() => formatDate('not a date', 'th')).toThrow();
    expect(() => formatMonthYear('nonsense', 'en')).toThrow();
  });
});

describe('language tags', () => {
  it('gives every locale a tag that starts with its own code', () => {
    for (const locale of locales) {
      expect(localeTags[locale]).toMatch(new RegExp(`^${locale}-[A-Z]{2}$`));
    }
  });

  it('writes og:locale with an underscore, as Facebook reads it', () => {
    expect(ogLocale('th')).toBe('th_TH');
    expect(ogLocale('en')).toBe('en_US');
  });

  it('lists the other language, and never the page its own', () => {
    expect(otherLocales('th')).toEqual(['en']);
    expect(otherLocales('en')).toEqual(['th']);

    for (const locale of locales) {
      expect(otherLocales(locale)).not.toContain(locale);
      expect(otherLocales(locale)).toHaveLength(locales.length - 1);
    }
  });
});

describe('meta descriptions', () => {
  /**
   * The window a search result shows. Shorter than 120 and the result looks
   * thin; past about 155 Google cuts the sentence off mid-word, which on a
   * Thai page can cut inside a word that has no space in it at all.
   */
  const MIN = 120;
  const MAX = 155;

  it('gives every page one, written for the job', () => {
    for (const route of SITE_ROUTES) {
      expect(route.descriptionKey).toMatch(/^meta\./);
    }
  });

  it('keeps every description inside the window a result shows', () => {
    for (const route of SITE_ROUTES) {
      for (const locale of locales) {
        const description = t(locale, route.descriptionKey);

        expect(description.length).toBeGreaterThanOrEqual(MIN);
        expect(description.length).toBeLessThanOrEqual(MAX);
      }
    }
  });

  it('says something different about each page', () => {
    for (const locale of locales) {
      const descriptions = SITE_ROUTES.map((route) => t(locale, route.descriptionKey));

      expect(new Set(descriptions).size).toBe(descriptions.length);
    }
  });

  it('does not reuse the lead, which is written for under the h1', () => {
    for (const route of SITE_ROUTES) {
      for (const locale of locales) {
        expect(t(locale, route.descriptionKey)).not.toBe(route.lead[locale]);
      }
    }
  });
});
