import type { APIRequestContext } from '@playwright/test';

import { resolveLink } from './routes';
import type { Issue } from './types';

/**
 * One status per URL for the whole run. A nav bar repeats the same links on
 * every page, so without this the check would re-request them each time.
 */
export class LinkChecker {
  private readonly statuses = new Map<string, number>();

  constructor(
    private readonly request: APIRequestContext,
    private readonly baseURL: string,
  ) {}

  private async statusFor(url: string): Promise<number> {
    const cached = this.statuses.get(url);
    if (cached !== undefined) return cached;

    let status: number;
    try {
      // GET rather than HEAD: static hosts do not all answer HEAD properly.
      const response = await this.request.get(url, { maxRedirects: 5 });
      status = response.status();
    } catch {
      status = 0;
    }
    this.statuses.set(url, status);
    return status;
  }

  /** Report every same-origin link on this page that does not resolve. */
  async check(hrefs: string[], pageUrl: string): Promise<Issue[]> {
    const issues: Issue[] = [];
    const seen = new Set<string>();

    for (const href of hrefs) {
      const link = resolveLink(href, pageUrl, this.baseURL);
      // Off-site links are not ours to keep alive; fragments and query
      // strings point at a page the crawl already covers.
      if (!link || link.skippedBecause) continue;
      if (seen.has(link.url)) continue;
      seen.add(link.url);

      const status = await this.statusFor(link.url);
      if (status === 0) {
        issues.push({
          check: 'broken-link',
          severity: 'error',
          message: `the link to ${href} could not be requested`,
          selector: `a[href="${href}"]`,
        });
        continue;
      }
      if (status >= 400) {
        issues.push({
          check: 'broken-link',
          severity: 'error',
          message: `the link to ${href} answers HTTP ${status}`,
          selector: `a[href="${href}"]`,
        });
      }
    }

    return issues;
  }
}
