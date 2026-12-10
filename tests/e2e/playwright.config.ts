import { defineConfig, devices } from '@playwright/test';

/**
 * The end-to-end suite. One command crawls every page, presses the keys a
 * visitor presses and reports every problem, so nobody has to click through
 * the site after each PR.
 *
 * Three widths crawl the site — a phone, a tablet at 768 and a desktop at
 * 1280 — and a fourth project sweeps a few widths on the home page alone.
 * The tablet exists because the English header overflowed between 768 and
 * 820px and neither of the other two widths was close enough to see it.
 *
 * The phone and the desktop also run the smoke tests and the flow tests
 * (task 13): those are the two form factors the task asks for, and they are
 * the two that differ in behaviour — below `lg` the nav is a sheet that
 * opens, above it the links are in the header. Running them on the tablet as
 * well would test the phone's sheet a second time.
 *
 * Base URL:
 *   - BASE_URL is used when it is set, so the same suite can run against a
 *     Vercel preview deployment.
 *   - Otherwise Playwright builds and previews the site itself on port 4321.
 */
/** The whole-site crawl, run once per width, and the home-page width sweep. */
const CRAWL = /site-check\.spec\.ts$/;
const SWEEP = /width-sweep\.spec\.ts$/;
/** One test per page, and the flows a visitor drives with the keyboard. */
const SMOKE = /smoke\.spec\.ts$/;
const FLOWS = /flows\.spec\.ts$/;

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
  workers: 3,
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
      testMatch: [CRAWL, SMOKE, FLOWS],
      use: { ...devices['Pixel 5'] },
    },
    {
      // 768px: the width an iPad reports in portrait, and the one the header
      // used to break just above. Every page is measured here now.
      name: 'tablet',
      testMatch: CRAWL,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 768, height: 1024 },
      },
    },
    {
      name: 'desktop',
      testMatch: [CRAWL, SMOKE, FLOWS],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      // The sweep sets its own viewport per test, so the device here only
      // decides the browser. It writes no report of its own: a page that
      // does not fit is a failing test, not a finding to grade.
      name: 'widths',
      testMatch: SWEEP,
      use: { ...devices['Desktop Chrome'] },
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
