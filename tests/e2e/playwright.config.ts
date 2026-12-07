import { defineConfig, devices } from '@playwright/test';

/**
 * Site check (task 02b). One command crawls every page and reports every
 * problem, so nobody has to click through the site after each PR.
 *
 * Base URL:
 *   - BASE_URL is used when it is set, so the same suite can run against a
 *     Vercel preview deployment.
 *   - Otherwise Playwright builds and previews the site itself on port 4321.
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:4321';
const usingExternalUrl = Boolean(process.env.BASE_URL);

/**
 * Vercel Deployment Protection answers 401 to anything without a session.
 * With the repo secret set, these headers let the check through and ask Vercel
 * to set a bypass cookie so follow-up navigations work too.
 * See the "Site check" section of README.md.
 */
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const extraHTTPHeaders = bypassSecret
  ? {
      'x-vercel-protection-bypass': bypassSecret,
      'x-vercel-set-bypass-cookie': 'true',
    }
  : undefined;

export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results',
  globalSetup: './global-setup.ts',
  globalTeardown: './global-teardown.ts',

  // The crawler is one long test per project; running the projects in
  // parallel is fine, but retrying would double-write the report.
  fullyParallel: true,
  retries: 0,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),

  // A whole-site crawl is slow by nature.
  timeout: 10 * 60 * 1000,
  expect: { timeout: 10 * 1000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: '../../playwright-report', open: 'never' }],
  ],

  use: {
    baseURL,
    extraHTTPHeaders,
    ignoreHTTPSErrors: false,
    screenshot: 'off',
    video: 'off',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],

  webServer: usingExternalUrl
    ? undefined
    : {
        command: 'npm run build && npm run preview',
        url: 'http://localhost:4321',
        // Never reuse a server already on 4321. The point of the check is to
        // look at the code as it is now, and a preview left running from
        // earlier would quietly serve a stale dist instead. If the port is
        // busy, Playwright says so, which is the right thing to be told.
        reuseExistingServer: false,
        timeout: 3 * 60 * 1000,
        stdout: 'ignore',
        stderr: 'pipe',
      },
});
