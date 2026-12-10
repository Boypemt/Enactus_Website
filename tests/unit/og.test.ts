import { describe, expect, it } from 'vitest';

import { SITE_ROUTES } from '../../src/data/routes';
import { locales } from '../../src/i18n/utils';
import { OG_HEIGHT, OG_WIDTH, ogImagePath, ogRouteParam } from '../../src/lib/og';
import {
  layoutTitle,
  measureText,
  renderOgImage,
  TITLE_COLUMN,
} from '../../src/lib/og-image';
import { REFERENCE_SIZE } from '../../src/lib/og-text';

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

describe('layoutTitle', () => {
  /** Every heading a card is made from, as the endpoint reads them. */
  const titles = locales.flatMap((locale) =>
    SITE_ROUTES.map((route) => ({ locale, text: route.h1[locale] })),
  );

  it('fits every page heading beside the leaf, in both languages', async () => {
    for (const { locale, text } of titles) {
      const { lines, fontSize } = await layoutTitle(text, locale);

      expect(lines.length).toBeGreaterThan(0);
      expect(lines.length).toBeLessThanOrEqual(TITLE_COLUMN.maxLines);

      for (const line of lines) {
        const width = ((await measureText(line)) * fontSize) / REFERENCE_SIZE;
        expect(width).toBeLessThanOrEqual(TITLE_COLUMN.width);
      }
    }
  });

  it('sets every heading at a size from the ladder', async () => {
    for (const { locale, text } of titles) {
      const { fontSize } = await layoutTitle(text, locale);
      expect(TITLE_COLUMN.sizes).toContain(fontSize);
    }
  });

  it('writes the whole heading, losing no letter to the break', async () => {
    // Joined with nothing: a Thai break falls where there was no space, so
    // only the spaces a break replaced may differ.
    const letters = (text: string): string => text.replace(/\s+/g, '');

    for (const { locale, text } of titles) {
      const { lines } = await layoutTitle(text, locale);

      expect(letters(lines.join(''))).toBe(letters(text));
    }
  });

  it('breaks English at its spaces, so the words come back as they were', async () => {
    for (const route of SITE_ROUTES) {
      const { lines } = await layoutTitle(route.h1.en, 'en');

      expect(lines.join(' ').replace(/\s+/g, ' ')).toBe(route.h1.en.replace(/\s+/g, ' '));
    }
  });

  it('breaks the longest heading over more than one line', async () => {
    const longest = titles.reduce((a, b) => (a.text.length >= b.text.length ? a : b));
    const { lines } = await layoutTitle(longest.text, longest.locale);

    expect(lines.length).toBeGreaterThan(1);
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
      await renderOgImage({
        title: 'เกี่ยวกับ Enactus CMU',
        wordmark: 'Enactus CMU, มหาวิทยาลัยเชียงใหม่',
        locale: 'th',
      }),
    );

    expect([...bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(pngSize(bytes)).toEqual({ width: OG_WIDTH, height: OG_HEIGHT });
  });

  it('paints Thai and English alike', async () => {
    const thai = await renderOgImage({
      title: 'ผลงานและรางวัล',
      wordmark: 'Enactus CMU, มหาวิทยาลัยเชียงใหม่',
      locale: 'th',
    });
    const english = await renderOgImage({
      title: 'Achievements',
      wordmark: 'Enactus CMU, Chiang Mai University',
      locale: 'en',
    });

    expect(thai.byteLength).toBeGreaterThan(0);
    expect(english.byteLength).toBeGreaterThan(0);
    // Two languages, two different cards: the title is really drawn.
    expect(new Uint8Array(thai)).not.toEqual(new Uint8Array(english));
  });
});
