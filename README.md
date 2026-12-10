# Enactus CMU website

The website for **Enactus CMU**, the Enactus student team at Chiang Mai
University. Its job is to let a visitor trust the team quickly and know what to
do next, whether they are a community member, a CMU student, a sponsor or an
Enactus judge.

It is a static, Thai-first site: Thai lives at `/` and English at `/en/`.

- **Framework:** [Astro](https://astro.build) with TypeScript in `strict` mode,
  static output
- **Styling:** Tailwind CSS v4 (tokens in `src/styles/global.css`)
- **Fonts:** self-hosted via `@fontsource` — IBM Plex Sans Thai for headings,
  Sarabun for body. No Google Fonts CDN.
- **Hosting:** Vercel (static)

## Requirements

**Node 24 or newer** (see `engines` in `package.json`). With `nvm`:

```sh
nvm use      # reads .nvmrc
```

Check what you have:

```sh
node -v
```

## Getting started

```sh
npm install
npm run dev
```

The dev server prints a local URL, usually <http://localhost:4321>.

## Scripts

| Script                 | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `npm run dev`          | Start the dev server with hot reload                              |
| `npm run build`        | Build the static site into `dist/`                                |
| `npm run preview`      | Serve the built `dist/` locally                                   |
| `npm run check`        | Type-check Astro and TypeScript (`astro check`)                   |
| `npm test`             | Run the unit tests (Vitest + the Astro Container API)             |
| `npm run lint`         | ESLint: Astro, accessibility, TypeScript and the tokens-only rule |
| `npm run format`       | Rewrite files with Prettier                                       |
| `npm run format:check` | Fail if anything is unformatted                                   |
| `npm run site:check`   | Crawl every page and report every problem (see below)             |

## Site check

One command visits **every page on the site**, checks it, and writes a report
plus screenshots. Nobody has to click through the pages after a change.

```sh
npm run site:check                                        # build, preview and check locally
npm run site:check:url -- https://your-deploy.vercel.app  # check a deployment
```

It crawls the site three times — as a phone (Pixel 5, 393px), as a tablet
(768x1024) and as a desktop (1280x800) — and on each page it checks:

- the HTTP status, and that `/this-page-does-not-exist` really answers 404
- no `console.error` and no uncaught JavaScript errors
- no failed requests for CSS, JS, fonts or images
- exactly one `<h1>`, and it is not empty
- `<html lang>` matches the route: `th` on Thai pages, `en` under `/en/`
- a `<title>` that is present and not reused by another page in the same language
- an `alt` attribute on every `<img>`
- no sideways scrolling, at the project's own width **and** at 360px
- every internal link resolves
- accessibility, with axe against WCAG 2.2 AA
- no leftover text: `lorem`, `TODO`, `undefined`, `NaN`, `[object Object]` or a
  raw i18n key showing through

It never stops at the first problem, and it does not hard-code any routes: it
starts at `/` and `/en/`, then follows every same-origin link it finds, so a new
page is checked as soon as something links to it.

A fourth project, `widths`, sweeps the home page in both languages at 320, 768,
820 and 1024px. Those are the edges a fixed crawl width steps over: the English
header once overflowed only between 768 and about 820px, where no project
landed. A page that does not fit there fails the run rather than filing a
finding.

### Where the output goes

Everything lands in `site-check/`, which is gitignored:

| File                                           | What it is                                                                              |
| ---------------------------------------------- | --------------------------------------------------------------------------------------- |
| `site-check/report.md`                         | The short readable version: failures first, then warnings, then one line per clean page |
| `site-check/report.json`                       | The same findings as data, for a tool or an AI reviewer                                 |
| `site-check/screenshots/<project>/<route>.png` | A full-page screenshot of every page, e.g. `screenshots/mobile/home.png`                |

The run fails if any page has an **error**. Warnings do not fail it: axe
findings of moderate or minor impact are warnings, and so are the two things
that are simply not built yet (the English routes, and a custom 404 page).

Run it with no preview server already on port 4321: the check starts its own,
so that it always looks at a fresh build rather than whatever was left running.

### In CI

- Every pull request runs the check against a fresh local build and uploads
  `site-check/` as an artifact named **site-check**, including when it fails.
- When a Vercel Preview finishes deploying, `site-check-preview.yml` runs the
  same check against the real preview URL and uploads **site-check-preview**.

That second workflow listens for Vercel's
[`repository_dispatch` events](https://vercel.com/docs/git/vercel-for-github#repository-dispatch-events):
Vercel sends `vercel.deployment.success` when a deployment goes live, carrying
the deployment URL in `client_payload.url` and the deployed commit in
`client_payload.git.sha`. The workflow checks that commit out, so the crawler's
own code matches the site it is crawling.

Two things have to be true before it ever runs:

1. **Repository dispatch events must be on** in Vercel: Project → Settings →
   Git. (They replace the older `deployment_status` events, which Vercel now
   recommends migrating away from.)
2. **The workflow file must be on `main`.** GitHub only runs
   `repository_dispatch` workflows from the default branch, so it stays dormant
   until the branch adding it is merged.

Before then, or at any time, run it by hand: Actions → **Site check (Vercel
preview)** → **Run workflow**, and give it a deployment URL. Or locally:

```sh
npm run site:check:url -- https://your-deploy.vercel.app
```

Production deployments are skipped here, because the `site-check` job in
`ci.yml` already checks `main` on every push.

### Checking a protected Vercel deployment

If Vercel **Deployment Protection** is on, an unauthenticated request to a
preview gets `401` and the check cannot read anything. To let it through:

1. In Vercel: **Project → Settings → Deployment Protection → Protection Bypass
   for Automation**, and create a secret.
2. In GitHub: **Settings → Secrets and variables → Actions → New repository
   secret**, named `VERCEL_AUTOMATION_BYPASS_SECRET`, holding that value.

The Playwright config picks the variable up and sends it as the
`x-vercel-protection-bypass` header, with `x-vercel-set-bypass-cookie: true` so
later navigations keep working. To check a protected deployment from your own
machine, set the same variable first:

```sh
# bash
VERCEL_AUTOMATION_BYPASS_SECRET=xxx npm run site:check:url -- https://your-deploy.vercel.app
```

```powershell
# PowerShell
$env:VERCEL_AUTOMATION_BYPASS_SECRET = "xxx"
npm run site:check:url -- https://your-deploy.vercel.app
```

Without protection on, no secret is needed.

## Project layout

```text
src/
  components/
    ui/          primitives: Button, Container, Section, Card, Badge, …
    layout/      Header, Footer, LanguageSwitcher, SkipLink, MobileNav
    sections/    page sections built from the ui primitives
  content/       content collections (projects/, awards/)
  data/          site.ts — contact, social links, partners
  i18n/          th.json, en.json and helpers
  layouts/       BaseLayout.astro
  pages/         routes; the en/ mirror holds the English pages
  styles/        global.css (@theme tokens, base layer)
  assets/        images, and brand/ for official Enactus logo files only
tests/
  unit/          Vitest + Astro Container API
  e2e/           Playwright + axe
```

## Documentation

Read these before changing anything:

- [CLAUDE.md](CLAUDE.md) — the working rules: stack, golden rules, git workflow
- [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md) — who the site is for and what
  it must do
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — colour, type and component
  tokens
- [docs/CONTENT.md](docs/CONTENT.md) — the approved Thai and English copy, with
  sources
- [docs/CONTENT_GAPS.md](docs/CONTENT_GAPS.md) — what the team still needs to
  supply
- [docs/ROADMAP.md](docs/ROADMAP.md) — the order the work is done in, one task
  per pull request
- [docs/RESEARCH.md](docs/RESEARCH.md) — background notes

Two rules are worth repeating here:

1. **Nothing is invented.** Every number, date, name, quote and link comes from
   `docs/CONTENT.md`. If a fact is missing, the block renders nothing and the
   gap is listed in `docs/CONTENT_GAPS.md`.
2. **Copy is data, not markup.** Thai and English strings live in
   `src/content/`, `src/data/` and `src/i18n/`; components only render props.

## Current state

Bootstrap and quality tooling (tasks 01 and 02). `src/pages/index.astro` is
still a temporary page that renders the site name and tagline in both fonts so
they can be checked; the design tokens, components and real pages arrive in the
later tasks listed in `docs/ROADMAP.md`.

Every commit is checked locally by Husky (ESLint and Prettier on staged files,
commitlint on the message) and every pull request by GitHub Actions, which also
runs the [site check](#site-check). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Trademark

Enactus and the Enactus logo are trademarks of Enactus. Only the official logo
files the team supplies may be used, and they are never redrawn or recoloured.
