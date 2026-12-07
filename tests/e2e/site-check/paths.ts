import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** The repository root, found from this file rather than from cwd. */
export const repoRoot = path.resolve(here, '../../..');

/** Everything the site check writes lives under one gitignored folder. */
export const outputDir = path.join(repoRoot, 'site-check');
export const screenshotsDir = path.join(outputDir, 'screenshots');

/**
 * One file per Playwright project, written by the spec and merged into the
 * report by the global teardown. Keeping them separate means the two projects
 * can run in parallel without fighting over one file.
 */
export const rawDir = path.join(outputDir, 'raw');
