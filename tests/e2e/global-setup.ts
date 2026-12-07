import fs from 'node:fs/promises';

import { outputDir, rawDir, screenshotsDir } from './site-check/paths';

/**
 * Start every run from an empty site-check folder, so a stale screenshot or a
 * leftover raw file from a previous run can never end up in the report.
 */
export default async function globalSetup(): Promise<void> {
  await fs.rm(outputDir, { recursive: true, force: true });
  await fs.mkdir(rawDir, { recursive: true });
  await fs.mkdir(screenshotsDir, { recursive: true });
}
