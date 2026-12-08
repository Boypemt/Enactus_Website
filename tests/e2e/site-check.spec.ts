import fs from 'node:fs/promises';
import path from 'node:path';

import { expect, test, type Page } from '@playwright/test';

import {
  checkHeadings,
  checkHtmlLang,
  checkImageAlt,
  checkLeftoverText,
  checkOverflow,
  checkSignals,
  checkStatus,
  checkTitle,
  hasCustom404,
  watchPage,
  type StatusExpectation,
} from './site-check/checks';
import { checkAxe } from './site-check/axe';
import { LinkChecker } from './site-check/links';
import { rawDir, screenshotsDir } from './site-check/paths';
import {
  NOT_FOUND_PROBE,
  SEEDS,
  normaliseRoute,
  resolveLink,
  routeToSlug,
} from './site-check/routes';
import type { Issue, PageResult, ProjectRun } from './site-check/types';

/** Stop crawling at this many routes, so a link loop can never hang CI. */
const MAX_PAGES = 200;

/**
 * Every same-origin `<a href>` on the page, as written in the markup.
 * Hidden links count: a visitor with a keyboard or a screen reader can reach
 * them, and a broken one is still broken.
 */
async function collectHrefs(page: Page): Promise<string[]> {
  return page.$$eval('a[href]', (anchors) =>
    anchors.map((a) => a.getAttribute('href') ?? '').filter((href) => href !== ''),
  );
}

/**
 * What a route is expected to answer, and whether a miss is an error.
 *
 * `/en/` does not exist until the i18n routing lands in task 05, and the
 * custom 404 page does not exist yet either, so findings on those two are
 * warnings for now. Everything else is an error.
 */
function expectationFor(route: string, custom404: boolean): StatusExpectation {
  if (route === NOT_FOUND_PROBE) {
    return custom404
      ? { route, expected: 404 }
      : {
          route,
          expected: 404,
          soft: true,
          softReason: 'no src/pages/404.astro yet, so Astro serves its own 404 page',
        };
  }

  const seed = SEEDS.find((s) => normaliseRoute(s.route) === route);
  if (seed?.optionalUntilBuilt) {
    return {
      route,
      expected: 200,
      soft: true,
      softReason: 'this locale is not built yet (see docs/prompts/05-i18n-layout.md)',
    };
  }

  return { route, expected: 200 };
}

test.describe('site check', () => {
  test('crawls every page and records what is wrong', async ({
    page,
    request,
    baseURL,
  }, testInfo) => {
    expect(baseURL, 'baseURL must be set by the Playwright config').toBeTruthy();
    const base = baseURL as string;
    const custom404 = hasCustom404();
    const signals = watchPage(page, base);
    const links = new LinkChecker(request, base);

    const startedAt = new Date().toISOString();
    const results: PageResult[] = [];
    const titlesSeen = new Map<string, string>();

    const queue: string[] = [];
    const queued = new Set<string>();
    const visited = new Set<string>();
    const skipped: string[] = [];

    const enqueue = (route: string): void => {
      if (queued.has(route)) return;
      queued.add(route);
      queue.push(route);
    };

    for (const seed of SEEDS) enqueue(normaliseRoute(seed.route));
    enqueue(NOT_FOUND_PROBE);

    while (queue.length > 0) {
      const route = queue.shift() as string;
      if (visited.has(route)) continue;

      if (visited.size >= MAX_PAGES) {
        skipped.push(route);
        continue;
      }
      visited.add(route);

      // Only findings from this page, not from the ones before it.
      signals.consoleErrors.length = 0;
      signals.pageErrors.length = 0;
      signals.failedRequests.length = 0;

      const issues: Issue[] = [];
      const expectation = expectationFor(route, custom404);

      const response = await page.goto(route, { waitUntil: 'load' });
      const status = response?.status() ?? null;
      issues.push(...checkStatus(status, expectation));

      // A page that did not load has nothing else worth checking.
      const loaded = status !== null && status < 500;
      const soft = expectation.soft === true;

      const title = loaded ? await page.title() : null;
      const lang = loaded ? await page.locator('html').getAttribute('lang') : null;
      const noindex = loaded
        ? await page.evaluate(() =>
            (
              document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? ''
            ).includes('noindex'),
          )
        : false;

      if (loaded) {
        issues.push(...checkSignals(signals));
        issues.push(...(await checkHeadings(page, soft)));
        issues.push(...checkHtmlLang(route, lang, soft));
        issues.push(...checkTitle(route, title, titlesSeen, soft, noindex));
        issues.push(...(await checkImageAlt(page)));
        issues.push(...(await checkOverflow(page)));
        issues.push(...(await checkLeftoverText(page)));
        issues.push(...(await checkAxe(page)));

        const hrefs = await collectHrefs(page);
        issues.push(...(await links.check(hrefs, page.url())));
        for (const href of hrefs) {
          const link = resolveLink(href, page.url(), base);
          if (!link?.route) continue;
          if (visited.has(link.route)) continue;
          enqueue(link.route);
        }
      }

      // A screenshot of every page at the project's own width, so a reviewer
      // can see the page without running anything.
      let screenshot: string | null = null;
      if (loaded) {
        const relative = path.join(
          'screenshots',
          testInfo.project.name,
          `${routeToSlug(route)}.png`,
        );
        await page.screenshot({
          path: path.join(
            screenshotsDir,
            testInfo.project.name,
            `${routeToSlug(route)}.png`,
          ),
          fullPage: true,
        });
        screenshot = relative.split(path.sep).join('/');
      }

      results.push({
        route,
        project: testInfo.project.name,
        status,
        title,
        lang,
        screenshot,
        issues,
      });
    }

    const run: ProjectRun = {
      project: testInfo.project.name,
      baseURL: base,
      startedAt,
      finishedAt: new Date().toISOString(),
      pages: results,
      skipped,
    };

    await fs.mkdir(rawDir, { recursive: true });
    await fs.writeFile(
      path.join(rawDir, `${routeToSlug(testInfo.project.name)}.json`),
      `${JSON.stringify(run, null, 2)}\n`,
      'utf8',
    );

    const errors = results.flatMap((result) =>
      result.issues
        .filter((issue) => issue.severity === 'error')
        .map((issue) => `${result.route} [${issue.check}] ${issue.message}`),
    );

    expect(errors, 'see site-check/report.md for the full report').toEqual([]);
  });
});
