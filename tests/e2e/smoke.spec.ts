import { expect, test } from '@playwright/test';

import { EXPECTED_PAGES, pagesIn } from './support/pages';

/**
 * One test per page per language: the page answers 200 and shows exactly the
 * heading its data says it should.
 *
 * What this does *not* repeat: the crawler in site-check.spec.ts already
 * checks the status of every page it reaches, that each has exactly one
 * non-empty `h1`, that nothing scrolls sideways and that no page logs a
 * console error — at three widths, on every page, including the ones this
 * table does not name. Those checks stay there.
 *
 * What is new here is the binding between a page and its content: the crawler
 * can only see that *an* h1 exists, not that the right words are in it. A
 * heading that went missing from `src/data/routes.ts`, or an English route
 * rendering the Thai string, is invisible to a crawl and obvious here.
 *
 * The status assertion is kept as a guard rather than as a second opinion: a
 * typo in the route table would otherwise measure the 404 page, which has an
 * h1 of its own and would make the heading check quietly meaningless.
 */
test.describe('smoke', () => {
  test('every page in the table exists in both languages', () => {
    const th = pagesIn('th').map((page) => page.route);
    const en = pagesIn('en').map((page) => page.route);

    expect(
      th.length,
      'no Thai pages found — is src/data/routes.ts empty?',
    ).toBeGreaterThan(0);
    // A project file that exists in one language only is the realistic way
    // for these two to drift apart.
    expect(en.length, `Thai: ${th.join(', ')} / English: ${en.join(', ')}`).toBe(
      th.length,
    );
  });

  for (const { route, locale, h1, source } of EXPECTED_PAGES) {
    test(`${route} shows its ${locale === 'th' ? 'Thai' : 'English'} heading`, async ({
      page,
    }) => {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `${route} must answer 200`).toBe(200);

      const headings = page.locator('h1');
      await expect(headings, `${route} must have exactly one h1`).toHaveCount(1);
      await expect(headings, `the h1 of ${route} is written in ${source}`).toHaveText(h1);
    });
  }
});
