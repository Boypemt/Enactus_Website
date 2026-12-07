import fs from 'node:fs/promises';
import path from 'node:path';

import { expect, test, type Page } from '@playwright/test';

import { rawDir } from './site-check/paths';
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

test.describe('site check', () => {
  test('crawls every page and records what is wrong', async ({
    page,
    baseURL,
  }, testInfo) => {
    expect(baseURL, 'baseURL must be set by the Playwright config').toBeTruthy();
    const base = baseURL as string;

    const startedAt = new Date().toISOString();
    const results: PageResult[] = [];

    /** Routes still to visit, and the page that linked to each. */
    const queue: string[] = [];
    const queued = new Set<string>();
    const visited = new Set<string>();
    const skipped: string[] = [];

    for (const seed of SEEDS) {
      const route = normaliseRoute(seed.route);
      if (!queued.has(route)) {
        queued.add(route);
        queue.push(route);
      }
    }
    queued.add(NOT_FOUND_PROBE);
    queue.push(NOT_FOUND_PROBE);

    while (queue.length > 0) {
      const route = queue.shift() as string;
      if (visited.has(route)) continue;

      if (visited.size >= MAX_PAGES) {
        skipped.push(route);
        continue;
      }
      visited.add(route);

      const issues: Issue[] = [];
      const response = await page.goto(route, { waitUntil: 'load' });
      const status = response?.status() ?? null;

      const hrefs = await collectHrefs(page);
      for (const href of hrefs) {
        const link = resolveLink(href, page.url(), base);
        if (!link?.route) continue;
        if (visited.has(link.route) || queued.has(link.route)) continue;
        queued.add(link.route);
        queue.push(link.route);
      }

      results.push({
        route,
        project: testInfo.project.name,
        status,
        title: await page.title(),
        lang: await page.locator('html').getAttribute('lang'),
        screenshot: null,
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

    expect(
      results.length,
      'the crawler must visit at least the Thai home page',
    ).toBeGreaterThan(0);
  });
});
