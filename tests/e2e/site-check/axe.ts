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

export async function checkAxe(page: Page): Promise<Issue[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  return results.violations.map((violation) => {
    const impact = violation.impact ?? 'minor';
    const targets = violation.nodes
      .flatMap((node) => node.target.map((t) => String(t)))
      .slice(0, 3);

    return {
      check: 'axe' as const,
      severity: FAILING_IMPACTS.has(impact) ? ('error' as const) : ('warning' as const),
      message: `${violation.id} (${impact}, ${violation.nodes.length} element${violation.nodes.length === 1 ? '' : 's'}): ${violation.help} — ${violation.helpUrl}`,
      selector: targets.join(', ') || undefined,
    };
  });
}
