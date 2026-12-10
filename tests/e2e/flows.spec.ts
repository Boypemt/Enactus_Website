import { expect, test, type Locator, type Page } from '@playwright/test';

import {
  localizePath,
  locales,
  switchLocalePath,
  type Locale,
} from '../../src/i18n/utils';
import { EXPECTED_PAGES } from './support/pages';

/**
 * The three things on this site a visitor *does*, as opposed to reads: switch
 * language, open the phone menu, and skip the header. Each one is chrome from
 * BaseLayout, so a break shows up on every page at once, and each one is
 * invisible to a crawl — the crawler loads pages and never presses a key.
 *
 * The fourth flow the task asks for, "every internal link resolves, crawled
 * from home", is task 02b's crawler: it starts at `/` and `/en/`, follows
 * every same-origin link it finds and checks the status of each. It is not
 * repeated here.
 *
 * Everything below is driven by the keyboard, not by `click()` where a key
 * press is what matters: a menu that only opens with a mouse, or a skip link
 * that moves the viewport without moving focus, both pass a click-based test.
 */

/** The `lg` breakpoint, where the desktop nav replaces the phone menu. */
const LG_BREAKPOINT = 1024;

/** The other language — there are two, so "the other one" is well defined. */
function otherLocale(locale: Locale): Locale {
  return locale === 'th' ? 'en' : 'th';
}

/**
 * Press Tab until the element has focus, so the path there is a real one. An
 * element that already has focus needs no key press: inside the open sheet the
 * focus trap means every Tab eventually comes back round, and a helper that
 * always pressed first would quietly depend on how many links the menu holds.
 */
async function tabTo(page: Page, target: Locator, presses = 12): Promise<void> {
  const hasFocus = (): Promise<boolean> =>
    target.evaluate((node) => node === document.activeElement);

  if (await hasFocus()) return;

  for (let i = 0; i < presses; i += 1) {
    await page.keyboard.press('Tab');
    if (await hasFocus()) return;
  }
  throw new Error(`nothing reached that element in ${presses} Tab presses`);
}

/**
 * The language switcher this width shows. It is in the header above `lg` and
 * inside the phone sheet below it, which is the same switcher in two places:
 * whichever one the visitor can see is the one to use.
 */
async function languageLink(page: Page, target: Locale): Promise<Locator> {
  const link = page.locator(`a[hreflang="${target}"]:visible`);
  if ((await link.count()) === 0) {
    await page.locator('#menu-toggle').click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
  }
  await expect(link, 'exactly one language switcher is visible at a time').toHaveCount(1);
  return link;
}

test.describe('switching language', () => {
  for (const { route, locale, h1 } of EXPECTED_PAGES) {
    test(`${route} switches to the same page in the other language`, async ({ page }) => {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `${route} must answer 200`).toBe(200);
      await expect(page.locator('h1')).toHaveText(h1);

      const target = otherLocale(locale);
      const expectedRoute = switchLocalePath(route, target);
      const twin = EXPECTED_PAGES.find((other) => other.route === expectedRoute);
      if (!twin) {
        throw new Error(`${expectedRoute} is missing from the page table`);
      }

      await (await languageLink(page, target)).click();
      await page.waitForLoadState('load');

      // The page, not the home page: the same subject, written in the other
      // language. Checking the heading as well as the path is what tells a
      // switch that lands on `/` apart from a correct one. The path is
      // compared rather than waited for, so a switcher pointing at the wrong
      // page fails at once instead of timing out.
      expect(
        new URL(page.url()).pathname,
        `switching to ${target} from ${route} must land on ${expectedRoute}`,
      ).toBe(expectedRoute);
      await expect(page.locator('html')).toHaveAttribute('lang', target);
      await expect(page.locator('h1')).toHaveText(twin.h1);
    });
  }
});

test.describe('the phone menu', () => {
  test.beforeEach(({ viewport }) => {
    test.skip(
      (viewport?.width ?? 0) >= LG_BREAKPOINT,
      'above lg the header shows the nav itself and there is no menu button',
    );
  });

  for (const locale of locales) {
    test(`opens with the keyboard, keeps focus inside and closes on Escape (${locale})`, async ({
      page,
    }) => {
      await page.goto(localizePath('/', locale), { waitUntil: 'load' });

      const toggle = page.locator('#menu-toggle');
      const sheet = page.locator('#mobile-menu');

      // The button is shipped hidden and the inline script un-hides it, so a
      // visitor without JavaScript is never offered a button that does
      // nothing. If this fails, the script did not run.
      await expect(toggle).toBeVisible();
      await expect(sheet).toBeHidden();

      await tabTo(page, toggle);
      await page.keyboard.press('Enter');

      await expect(sheet).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(
        sheet.locator(':focus'),
        'opening the sheet must move focus into it',
      ).toHaveCount(1);

      // Shift+Tab off the first item wraps to the last rather than leaving the
      // sheet for the page behind it, which `aria-modal` alone does not do.
      await page.keyboard.press('Shift+Tab');
      await expect(
        sheet.locator(':focus'),
        'focus must stay inside the sheet',
      ).toHaveCount(1);

      await page.keyboard.press('Escape');

      await expect(sheet).toBeHidden();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle, 'closing must give focus back to the button').toBeFocused();
    });

    test(`closes from its close button and gives focus back (${locale})`, async ({
      page,
    }) => {
      await page.goto(localizePath('/', locale), { waitUntil: 'load' });

      const toggle = page.locator('#menu-toggle');
      const sheet = page.locator('#mobile-menu');
      const close = page.locator('#menu-close');

      await tabTo(page, toggle);
      await page.keyboard.press('Enter');
      await expect(sheet).toBeVisible();

      await tabTo(page, close);
      await page.keyboard.press('Enter');

      await expect(sheet).toBeHidden();
      await expect(toggle).toBeFocused();
    });
  }
});

test.describe('the skip link', () => {
  for (const locale of locales) {
    test(`is the first stop and moves focus to main (${locale})`, async ({ page }) => {
      await page.goto(localizePath('/', locale), { waitUntil: 'load' });

      const skip = page.locator('a[href="#main"]');
      await page.keyboard.press('Tab');
      await expect(skip, 'the skip link must be the first focusable thing').toBeFocused();

      // It is `sr-only` until it has focus. Once focused it is a real target:
      // the design system asks for at least 48px (CLAUDE.md golden rule 5).
      const box = await skip.boundingBox();
      expect(
        box?.height ?? 0,
        'the focused skip link must be tappable',
      ).toBeGreaterThanOrEqual(48);

      await page.keyboard.press('Enter');

      await expect(page.locator('#main'), 'focus must land on <main>').toBeFocused();
      expect(new URL(page.url()).hash).toBe('#main');
    });
  }
});
