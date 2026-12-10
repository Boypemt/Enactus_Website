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

/**
 * Present, not empty, and unique among the indexed routes of the same locale.
 *
 * A noindex page is exempt from the uniqueness half, and is not recorded as
 * having claimed its title. Duplicate titles are an SEO problem, and a page
 * that is not in the index cannot have one — the 404 page is the case that
 * showed this up: it is served both at `/404` and for every unknown path, so
 * one document legitimately answers at two routes with one title.
 */
export function checkTitle(
  route: string,
  title: string | null,
  titlesSeen: Map<string, string>,
  soft: boolean,
  noindex = false,
): Issue[] {
  const severity = soft ? 'warning' : 'error';

  if (title === null || title.trim() === '') {
    return [{ check: 'title', severity, message: 'the <title> is missing or empty' }];
  }

  if (noindex) return [];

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

/** The phone width the design system targets. Everything must fit at 360px. */
export const NARROW_WIDTH = 360;

/**
 * How wide the page is, and how wide it may be.
 *
 * The width to measure against is `window.innerWidth`, except under mobile
 * emulation: there Chromium widens the layout viewport to fit overflowing
 * content, so innerWidth grows with the overflow and the comparison can never
 * fail. `document.documentElement.clientWidth` keeps reporting the real
 * viewport, so the narrower of the two is the honest number.
 *
 * Exported because the width sweep measures the same thing at widths no
 * project runs at; one definition of "too wide" for both.
 */
export async function measureWidth(
  page: Page,
): Promise<{ scrollWidth: number; viewport: number }> {
  const { scrollWidth, innerWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    clientWidth: document.documentElement.clientWidth,
  }));

  return { scrollWidth, viewport: Math.min(innerWidth, clientWidth) };
}

/** The element reaching furthest past the right edge, named well enough to find. */
export async function widestElement(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth;
    let worst: { selector: string; right: number } | null = null;
    for (const element of Array.from(document.body.querySelectorAll('*'))) {
      const box = element.getBoundingClientRect();
      if (box.width === 0 && box.height === 0) continue;
      const right = box.right + window.scrollX;
      if (right <= limit + 1) continue;
      if (worst === null || right > worst.right) {
        const tag = element.tagName.toLowerCase();
        const id = element.id ? `#${element.id}` : '';
        const cls =
          typeof element.className === 'string' && element.className.trim() !== ''
            ? `.${element.className.trim().split(/\s+/).slice(0, 3).join('.')}`
            : '';
        worst = { selector: `${tag}${id}${cls}`, right };
      }
    }
    return worst?.selector;
  });
}

/**
 * Buttons whose label has wrapped onto more than one line.
 *
 * A button is a target, and a two-line target reads as two things to press.
 * It is also the first sign that a column has been given less room than its
 * content needs, which is how the tablet widths were found wanting.
 *
 * The lines are counted from a Range over the label's own text, not from the
 * element's height: a button is `min-h-12` tall, so a wrapped label often
 * fits inside the height it already had. The selector is Button's own
 * signature — `rounded-control` with `justify-center` — which no plain link
 * in the nav or the footer carries.
 */
export async function wrappedButtons(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const wrapped: string[] = [];
    const buttons = document.querySelectorAll(
      '[class*="rounded-control"][class*="justify-center"]',
    );

    for (const button of Array.from(buttons)) {
      const box = button.getBoundingClientRect();
      if (box.width === 0 && box.height === 0) continue;

      const label = Array.from(button.childNodes).find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim() !== '',
      );
      if (!label) continue;

      const range = document.createRange();
      range.selectNodeContents(label);
      const lines = range.getClientRects().length;
      if (lines > 1) {
        wrapped.push(`${label.textContent?.trim() ?? ''} (${lines} lines)`);
      }
    }

    return wrapped;
  });
}

/**
 * Nothing may force a sideways scroll. Checked at the project's own width and
 * again at 360px, which is the narrowest screen the design system supports.
 */
export async function checkOverflow(page: Page): Promise<Issue[]> {
  const issues: Issue[] = [];
  const original = page.viewportSize();

  const at = async (label: string): Promise<void> => {
    const { scrollWidth, viewport } = await measureWidth(page);
    if (scrollWidth <= viewport) return;
    issues.push({
      check: 'overflow',
      severity: 'error',
      message: `horizontal overflow at ${label}: scrollWidth ${scrollWidth} > viewport ${viewport}`,
      selector: await widestElement(page),
    });
  };

  await at(`${original?.width ?? '?'}px`);

  if (original && original.width !== NARROW_WIDTH) {
    await page.setViewportSize({ width: NARROW_WIDTH, height: original.height });
    await at(`${NARROW_WIDTH}px`);
    await page.setViewportSize(original);
  }

  return issues;
}

/** Every image needs alt text; a decorative one needs alt="". */
export async function checkImageAlt(page: Page): Promise<Issue[]> {
  const missing = await page.$$eval('img', (images) =>
    images
      .filter((image) => !image.hasAttribute('alt'))
      .map((image) => image.getAttribute('src') ?? '(no src)'),
  );

  return missing.map((src) => ({
    check: 'img-alt' as const,
    severity: 'error' as const,
    message: `<img> has no alt attribute: ${src}`,
    selector: `img[src="${src}"]`,
  }));
}

/**
 * Text that should never reach a visitor: filler, debugging leftovers, and raw
 * i18n keys showing through because a lookup missed.
 */
const LEFTOVER_PATTERNS: { label: string; pattern: RegExp }[] = [
  { label: 'lorem ipsum filler', pattern: /lorem\s+ipsum|\blorem\b/i },
  { label: 'a TODO note', pattern: /\bTODO\b/ },
  { label: 'the word undefined', pattern: /\bundefined\b/i },
  { label: 'NaN', pattern: /\bNaN\b/ },
  { label: 'a stringified object', pattern: /\[object Object\]/ },
];

/**
 * The i18n namespaces from docs/CONTENT.md. Once src/i18n/th.json exists its
 * real keys are used instead, which removes any guessing.
 */
const I18N_NAMESPACES = [
  'site',
  'nav',
  'a11y',
  'source',
  'footer',
  'hero',
  'home',
  'about',
  'projects',
  'project',
  'achievements',
  'awards',
  'join',
  'contact',
  'cta',
  'steps',
  'faq',
];

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return prefix === '' ? [] : [prefix];
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flattenKeys(child, prefix === '' ? key : `${prefix}.${key}`),
  );
}

/** Every dotted key in src/i18n/th.json and en.json, when those exist. */
function knownI18nKeys(): string[] {
  const keys = new Set<string>();
  for (const file of ['src/i18n/th.json', 'src/i18n/en.json']) {
    const full = path.join(repoRoot, file);
    if (!fs.existsSync(full)) continue;
    try {
      for (const key of flattenKeys(JSON.parse(fs.readFileSync(full, 'utf8'))))
        keys.add(key);
    } catch {
      // A malformed translation file is the type-check's problem, not ours.
    }
  }
  return [...keys];
}

export async function checkLeftoverText(page: Page): Promise<Issue[]> {
  const text = await page.evaluate(() => document.body.innerText);
  const issues: Issue[] = [];

  for (const { label, pattern } of LEFTOVER_PATTERNS) {
    const match = pattern.exec(text);
    if (match) {
      issues.push({
        check: 'leftover-text',
        severity: 'error',
        message: `visible text contains ${label}: “${match[0]}”`,
      });
    }
  }

  const keys = knownI18nKeys();
  if (keys.length > 0) {
    for (const key of keys) {
      if (text.includes(key)) {
        issues.push({
          check: 'leftover-text',
          severity: 'error',
          message: `the raw i18n key “${key}” is visible, so a lookup missed`,
        });
      }
    }
  } else {
    // No translation files yet: fall back to the namespaces in CONTENT.md.
    const namespaced = new RegExp(
      `(?:^|[\\s>(\\["'])(${I18N_NAMESPACES.join('|')})\\.[a-z][a-zA-Z0-9]*`,
    );
    const match = namespaced.exec(text);
    if (match) {
      issues.push({
        check: 'leftover-text',
        severity: 'error',
        message: `visible text looks like a raw i18n key: “${match[0].trim()}”`,
      });
    }
  }

  return issues;
}
