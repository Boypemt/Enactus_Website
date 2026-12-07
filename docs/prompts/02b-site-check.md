# Task 02b — Automatic site check (crawler + accessibility + screenshots)

Read `CLAUDE.md` first.

## Why
The owner has no time to click through every page after each PR. We need one command, and one CI job, that:
- visits **every page automatically**
- reports every problem in a file that a reviewer (human or AI) can read
- saves screenshots of every page at phone and desktop width

Task 13 will extend this later with Lighthouse and flow tests. Build the foundation now.

## Branch
`test/site-check`

First commit: `docs: add site check prompt and roadmap entry`. It commits the already-modified files `docs/prompts/02b-site-check.md`, `docs/prompts/13-e2e-a11y.md` and `docs/ROADMAP.md`.

## Requirements
1. Add `@playwright/test` and `@axe-core/playwright`. Use the Playwright config in `tests/e2e/`.
   - Two projects:
     - `mobile`: `devices['Pixel 5']`, 393px wide. Also add a check at a 360px viewport for horizontal overflow.
     - `desktop`: 1280×800
   - `baseURL`:
     - use `process.env.BASE_URL` if it is set
     - otherwise use a `webServer` that runs `npm run build && npm run preview` on port 4321
2. Write a **crawler test** in `tests/e2e/site-check.spec.ts`:
   - Start at `/` and `/en/`. Follow every same-origin `<a href>` (no query strings or hashes) until there are no new pages, up to 200 pages.
   - Do not hard-code routes: new pages must be picked up automatically.
   - For **each page** and each project, check and **record** the following (do not stop at the first failure):
     - HTTP status is 200 (the 404 page is visited on purpose through `/this-page-does-not-exist` and must return 404 with the 404 `h1`)
     - no `console.error` and no uncaught page errors
     - no failed same-origin requests (status ≥ 400) for CSS, JS, fonts or images
     - exactly one `<h1>`, and it is not empty
     - `<html lang>` is `th` on Thai routes and `en` on `/en/` routes
     - `<title>` is present, not empty, and unique across pages within one locale
     - every `<img>` has an `alt` attribute
     - no horizontal overflow: `document.documentElement.scrollWidth <= window.innerWidth`, at 360px as well as at the project width
     - every internal link resolves (no 404s)
     - **axe:** collect all violations, and fail only on `serious` or `critical` impact
     - text that should never ship: `lorem`, `TODO`, `undefined`, `NaN`, `[object Object]` and raw i18n keys (e.g. `nav.home`). Scan the visible text.
   - Save a **full-page screenshot** for every page and project to `site-check/screenshots/<project>/<route-slug>.png` (`/` becomes `home`, `/en/about` becomes `en-about`).
3. **Report.** After all pages, write `site-check/report.json` and `site-check/report.md`:
   - a summary: pages checked, pass/fail counts per check, and the base URL with a timestamp
   - per page: route, project, and its list of issues (`check`, `message`, `severity`, selector if known)
   - the Markdown version is short and readable, showing failures first and listing passing pages in one line each

   The test run fails if any page has an issue of severity `error`. axe moderate/minor violations are `warning`.
4. Scripts and gitignore:
   - `npm run site:check` builds, previews and checks locally.
   - `npm run site:check:url -- https://some-url.vercel.app` checks a deployed URL. Use a small `scripts/site-check.mjs` that sets `BASE_URL` in a cross-platform way, because PowerShell has no `VAR=x cmd` syntax.
   - Add `site-check/`, `playwright-report/` and `test-results/` to `.gitignore`.
5. CI:
   - In `ci.yml`, add a `site-check` job that runs after `verify`:
     - install Playwright chromium, cached
     - run `npm run site:check`
     - upload `site-check/` as an artifact named `site-check`, even on failure
   - Add a new workflow `site-check-preview.yml` with `on: deployment_status`. It runs only when `state == 'success'` and the environment is a Vercel Preview.
     - It runs the same check with `BASE_URL` set to `github.event.deployment_status.environment_url` (fall back to `target_url`).
     - It uploads the artifact.
     - If Vercel Deployment Protection returns 401, use the `VERCEL_AUTOMATION_BYPASS_SECRET` repo secret as the `x-vercel-protection-bypass` header (plus `x-vercel-set-bypass-cookie: true`) via `extraHTTPHeaders`. Document the setup in the README.
6. README: add a "Site check" section covering:
   - both commands
   - where the report and screenshots go
   - the bypass secret setup

## Acceptance criteria
- `npm run site:check` passes on the current site. Right now that is only the font-check page plus 404, which is fine.
- Prove it catches real problems with temporary changes, then revert each one without committing it:
  - add a second `<h1>` → error reported
  - add a link to `/missing` → broken-link error
  - add a 600px-wide box → overflow error at 360px
  - add `<img>` without alt → error
- The CI artifact contains `report.md`, `report.json` and the screenshots.

## Commit plan
1. `docs: add site check prompt and roadmap entry`
2. `test: set up playwright with mobile and desktop projects`
3. `test: add same-origin crawler`
4. `test: add per-page checks for status, errors, headings and lang`
5. `test: add overflow, alt text, links and leftover-text checks`
6. `test: add axe accessibility checks`
7. `test: save full-page screenshots`
8. `test: write json and markdown site check report`
9. `chore: add cross-platform site check scripts`
10. `chore(ci): run site check in ci and upload artifact`
11. `chore(ci): run site check against vercel preview deployments`
12. `docs: document site check in readme`

## PR
Open a PR titled "test: automatic site check with crawler, axe and screenshots".
