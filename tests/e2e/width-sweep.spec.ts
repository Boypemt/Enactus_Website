import { expect, test } from '@playwright/test';

import { measureWidth, widestElement, wrappedButtons } from './site-check/checks';

/**
 * A handful of widths the crawl does not visit, on the page every visitor
 * sees first, in both languages.
 *
 * The crawl runs at three fixed widths (360 on mobile, 768 on tablet, 1280 on
 * desktop) and that is where the English header's overflow hid: it only
 * showed between the md breakpoint and about 820px, so no project landed on
 * it. These four widths are the edges that matter — the narrowest screen the
 * design system supports, the tablet breakpoint, the width just past it where
 * the English nav row used to break, and the width the desktop nav now starts
 * at. Thai and English both, because the English words are longer and it was
 * English that broke.
 *
 * Each width also checks that no button's label has wrapped. A button that
 * wraps is a target that reads as two, and it is the first thing to go when a
 * column is narrower than its content: at 768 the English "Join the team" sat
 * on three lines inside a hero column that was 44% of the page.
 *
 * It is a test and not a reported finding: there is nothing to grade here,
 * the page either fits or the build is wrong.
 */
const WIDTHS = [320, 768, 820, 1024] as const;

/** The site is `trailingSlash: 'never'`, so `/en/` is a 404 and not the home page. */
const HOME = [
  { language: 'Thai', path: '/' },
  { language: 'English', path: '/en' },
] as const;

test.describe('width sweep', () => {
  for (const { language, path } of HOME) {
    for (const width of WIDTHS) {
      test(`the ${language} home page fits at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(path, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);

        // Otherwise a typo in the path measures the 404 page, which fits
        // everywhere and would make this sweep quietly meaningless.
        expect(response?.status(), `${path} must answer 200`).toBe(200);

        const { scrollWidth, viewport } = await measureWidth(page);
        const widest = scrollWidth > viewport ? await widestElement(page) : undefined;

        expect(
          scrollWidth,
          widest === undefined
            ? `nothing may scroll sideways at ${width}px`
            : `widest element at ${width}px: ${widest}`,
        ).toBeLessThanOrEqual(viewport);

        expect(await wrappedButtons(page), `no button may wrap at ${width}px`).toEqual(
          [],
        );
      });
    }
  }
});
