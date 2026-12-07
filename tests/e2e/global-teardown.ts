import { writeReport } from './site-check/report';

/**
 * Runs after every project, pass or fail, so a failing run still leaves a
 * readable report behind.
 */
export default async function globalTeardown(): Promise<void> {
  await writeReport();
}
