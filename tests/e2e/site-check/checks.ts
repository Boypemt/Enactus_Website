import fs from 'node:fs';
import path from 'node:path';

import type { Page, Response } from '@playwright/test';

import { repoRoot } from './paths';
import { localeForRoute } from './routes';
import type { Issue } from './types';

/**
 * A custom 404 page is not built yet; Astro serves its own until then.
 * While that is true, findings on the 404 route are warnings naming the page
 * that has to be added, rather than errors that would block every PR.
 */
export function hasCustom404(): boolean {
  return (
    fs.existsSync(path.join(repoRoot, 'src/pages/404.astro')) ||
    fs.existsSync(path.join(repoRoot, 'src/pages/404.md'))
  );
}

/** What the crawler collected while the page was loading. */
export interface PageSignals {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: { url: string; status: number; resourceType: string }[];
}

/**
 * Attach the listeners before navigating, and keep collecting for the life of
 * the page. Returns the bag the listeners fill.
 */
export function watchPage(page: Page, baseURL: string): PageSignals {
  const signals: PageSignals = { consoleErrors: [], pageErrors: [], failedRequests: [] };
  const base = new URL(baseURL);

  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    // Chromium logs this for any response of 400 or more, including the
    // deliberate 404 probe. Real resource failures are reported by the
    // failed-request check, which reads the response objects directly, so
    // counting it here would only double up and fire on the 404 on purpose.
    if (message.text().startsWith('Failed to load resource:')) return;
    signals.consoleErrors.push(message.text());
  });

  page.on('pageerror', (error) => {
    signals.pageErrors.push(error.message);
  });

  // Only the resources the page needs in order to look right.
  const watchedTypes = new Set(['stylesheet', 'script', 'font', 'image']);
  page.on('response', (response: Response) => {
    const request = response.request();
    if (!watchedTypes.has(request.resourceType())) return;
    let url: URL;
    try {
      url = new URL(response.url());
    } catch {
      return;
    }
    if (url.host !== base.host) return;
    if (response.status() < 400) return;
    signals.failedRequests.push({
      url: url.pathname,
      status: response.status(),
      resourceType: request.resourceType(),
    });
  });

  return signals;
}

export interface StatusExpectation {
  route: string;
  /** The status the route must answer with. */
  expected: number;
  /** Report a mismatch as a warning rather than an error. */
  soft?: boolean;
  /** Why it is soft, for the report. */
  softReason?: string;
}

export function checkStatus(
  status: number | null,
  expectation: StatusExpectation,
): Issue[] {
  if (status === expectation.expected) return [];
  const message =
    status === null
      ? `no response for ${expectation.route}`
      : `expected HTTP ${expectation.expected}, got ${status}`;
  return [
    {
      check: 'status',
      severity: expectation.soft ? 'warning' : 'error',
      message: expectation.softReason
        ? `${message} — ${expectation.softReason}`
        : message,
    },
  ];
}

export function checkSignals(signals: PageSignals): Issue[] {
  const issues: Issue[] = [];

  for (const text of signals.consoleErrors) {
    issues.push({
      check: 'console',
      severity: 'error',
      message: `console.error: ${text}`,
    });
  }
  for (const text of signals.pageErrors) {
    issues.push({
      check: 'page-error',
      severity: 'error',
      message: `uncaught error: ${text}`,
    });
  }
  for (const failure of signals.failedRequests) {
    issues.push({
      check: 'failed-request',
      severity: 'error',
      message: `${failure.resourceType} request failed with ${failure.status}: ${failure.url}`,
    });
  }

  return issues;
}

/** Exactly one <h1>, and it has text in it. */
export async function checkHeadings(page: Page, soft: boolean): Promise<Issue[]> {
  const severity = soft ? 'warning' : 'error';
  const texts = await page.$$eval('h1', (nodes) =>
    nodes.map((n) => (n.textContent ?? '').trim()),
  );

  if (texts.length === 0) {
    return [{ check: 'h1', severity, message: 'no <h1> on the page' }];
  }
  if (texts.length > 1) {
    return [
      {
        check: 'h1',
        severity,
        message: `${texts.length} <h1> elements: ${texts.map((t) => `“${t}”`).join(', ')}`,
        selector: 'h1',
      },
    ];
  }
  if (texts[0] === '') {
    return [{ check: 'h1', severity, message: 'the <h1> is empty', selector: 'h1' }];
  }
  return [];
}

/** Thai routes are lang="th"; anything under /en/ is lang="en". */
export function checkHtmlLang(
  route: string,
  lang: string | null,
  soft: boolean,
): Issue[] {
  const severity = soft ? 'warning' : 'error';
  const expected = localeForRoute(route);

  if (lang === null || lang === '') {
    return [
      {
        check: 'html-lang',
        severity,
        message: 'no lang attribute on <html>',
        selector: 'html',
      },
    ];
  }
  if (lang !== expected) {
    return [
      {
        check: 'html-lang',
        severity,
        message: `expected lang="${expected}" on ${route}, got lang="${lang}"`,
        selector: 'html',
      },
    ];
  }
  return [];
}

/** Present, not empty, and unique among the routes of the same locale. */
export function checkTitle(
  route: string,
  title: string | null,
  titlesSeen: Map<string, string>,
  soft: boolean,
): Issue[] {
  const severity = soft ? 'warning' : 'error';

  if (title === null || title.trim() === '') {
    return [{ check: 'title', severity, message: 'the <title> is missing or empty' }];
  }

  const key = `${localeForRoute(route)}::${title.trim()}`;
  const other = titlesSeen.get(key);
  if (other !== undefined && other !== route) {
    return [
      {
        check: 'title',
        severity,
        message: `the title “${title.trim()}” is already used by ${other} in the same language`,
      },
    ];
  }
  titlesSeen.set(key, route);
  return [];
}
