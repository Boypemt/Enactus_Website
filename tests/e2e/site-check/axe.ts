import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import type { Issue } from './types';

/**
 * WCAG 2.2 AA is the target (CLAUDE.md golden rule 6), so those are the tags
 * we run. Everything axe finds is recorded; only serious and critical
 * violations fail the run, because moderate and minor ones are often judgement
 * calls that should not block a PR.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const FAILING_IMPACTS = new Set(['serious', 'critical']);

/**
 * The one escape hatch: an element carrying `data-axe-ignore="<reason>"` is
 * left out of the scan. It exists for the styleguide, which has to *show* a
 * colour pair that fails, and would otherwise fail its own check.
 *
 * Exclusions are never silent: each one is reported as a warning naming its
 * reason, so a lazy one is visible in site-check/report.md.
 */
const IGNORE_ATTRIBUTE = 'data-axe-ignore';

export async function checkAxe(page: Page): Promise<Issue[]> {
  const issues: Issue[] = [];

  const excluded = await page.$$eval(`[${IGNORE_ATTRIBUTE}]`, (nodes) =>
    nodes.map((node) => ({
      reason: node.getAttribute('data-axe-ignore') ?? '',
      tag: node.tagName.toLowerCase(),
    })),
  );

  for (const { reason, tag } of excluded) {
    issues.push({
      check: 'axe',
      severity: reason === '' ? 'error' : 'warning',
      message:
        reason === ''
          ? `<${tag}> is excluded from the accessibility scan but gives no reason; put one in ${IGNORE_ATTRIBUTE}`
          : `<${tag}> is deliberately excluded from the accessibility scan: ${reason}`,
      selector: `[${IGNORE_ATTRIBUTE}]`,
    });
  }

  const results = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .exclude(`[${IGNORE_ATTRIBUTE}]`)
    .analyze();

  for (const violation of results.violations) {
    const impact = violation.impact ?? 'minor';
    const targets = violation.nodes
      .flatMap((node) => node.target.map((t) => String(t)))
      .slice(0, 3);

    issues.push({
      check: 'axe',
      severity: FAILING_IMPACTS.has(impact) ? 'error' : 'warning',
      message: `${violation.id} (${impact}, ${violation.nodes.length} element${violation.nodes.length === 1 ? '' : 's'}): ${violation.help} — ${violation.helpUrl}`,
      selector: targets.join(', ') || undefined,
    });
  }

  return issues;
}
