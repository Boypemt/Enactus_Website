import { describe, expect, it } from 'vitest';

import { SITE_ROUTES } from '../../src/data/routes';
import { locales } from '../../src/i18n/utils';
import { OG_HEIGHT, OG_WIDTH, ogImagePath, ogRouteParam } from '../../src/lib/og';
import { renderOgImage, titleSize, wordmarkFor } from '../../src/lib/og-image';

describe('ogImagePath', () => {
  it('names the card after the page it belongs to', () => {
    expect(ogImagePath('/about', 'th')).toBe('/og/about.png');
    expect(ogImagePath('/projects/whywaste', 'th')).toBe('/og/projects/whywaste.png');
  });

  it('gives the home page a name of its own, since it has no path segment', () => {
    expect(ogImagePath('/', 'th')).toBe('/og/home.png');
    expect(ogImagePath('/', 'en')).toBe('/og/en/home.png');
  });

  it('puts the English cards under /en, like the English pages', () => {
    expect(ogImagePath('/about', 'en')).toBe('/og/en/about.png');
  });

  it('reads a path in either language, so a page never strips its own prefix', () => {
    expect(ogImagePath('/en/about', 'th')).toBe('/og/about.png');
    expect(ogImagePath('/en/about', 'en')).toBe('/og/en/about.png');
    expect(ogImagePath('/en', 'th')).toBe('/og/home.png');
  });

  it('gives every route in every language a card of its own', () => {
    const cards = locales.flatMap((locale) =>
      SITE_ROUTES.map((route) => ogImagePath(route.path, locale)),
    );

    expect(new Set(cards).size).toBe(cards.length);
    expect(cards.every((card) => card.endsWith('.png'))).toBe(true);
  });
});

describe('ogRouteParam', () => {
  it('is the card path without the folder or the extension', () => {
    expect(ogRouteParam('/about', 'th')).toBe('about');
    expect(ogRouteParam('/about', 'en')).toBe('en/about');
    expect(ogRouteParam('/', 'th')).toBe('home');
  });

  it('round-trips back to the path the head writes', () => {
    for (const locale of locales) {
      for (const route of SITE_ROUTES) {
        expect(`/og/${ogRouteParam(route.path, locale)}.png`).toBe(
          ogImagePath(route.path, locale),
        );
      }
    }
  });
});

describe('titleSize', () => {
  it('steps down as the title grows, because Thai has nowhere to break', () => {
    const sizes = ['สั้น', 'x'.repeat(25), 'x'.repeat(40), 'x'.repeat(80)].map(titleSize);

    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(new Set(sizes).size).toBe(sizes.length);
  });

  it('keeps every real page title on the card at a readable size', () => {
    for (const route of SITE_ROUTES) {
      for (const text of [route.h1.th, route.h1.en]) {
        expect(titleSize(text)).toBeGreaterThanOrEqual(40);
      }
    }
  });
});

describe('wordmarkFor', () => {
  it('signs the card with the site name', () => {
    expect(
      wordmarkFor({ title: 'เกี่ยวกับเรา', siteName: 'Enactus CMU', locale: 'th' }),
    ).toBe('Enactus CMU');
  });

  it('does not sign the home card, whose title is already the wordmark', () => {
    expect(
      wordmarkFor({ title: 'Enactus CMU', siteName: 'Enactus CMU', locale: 'th' }),
    ).toBeUndefined();
  });
});

describe('renderOgImage', () => {
  /** The PNG header: magic bytes, then IHDR's width and height as big-endian. */
  const pngSize = (bytes: Uint8Array): { width: number; height: number } => {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { width: view.getUint32(16), height: view.getUint32(20) };
  };

  it('paints a PNG at the size the head promises', async () => {
    const bytes = new Uint8Array(
      await renderOgImage({ title: 'เกี่ยวกับเรา', siteName: 'Enactus CMU', locale: 'th' }),
    );

    expect([...bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(pngSize(bytes)).toEqual({ width: OG_WIDTH, height: OG_HEIGHT });
  });

  it('paints Thai and English alike', async () => {
    const thai = await renderOgImage({
      title: 'ผลงานและรางวัล',
      siteName: 'Enactus CMU',
      locale: 'th',
    });
    const english = await renderOgImage({
      title: 'Achievements',
      siteName: 'Enactus CMU',
      locale: 'en',
    });

    expect(thai.byteLength).toBeGreaterThan(0);
    expect(english.byteLength).toBeGreaterThan(0);
    // Two languages, two different cards: the title is really drawn.
    expect(new Uint8Array(thai)).not.toEqual(new Uint8Array(english));
  });
});
