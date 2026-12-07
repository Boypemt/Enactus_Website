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
commitlint on the message) and every pull request by GitHub Actions. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## Trademark

Enactus and the Enactus logo are trademarks of Enactus. Only the official logo
files the team supplies may be used, and they are never redrawn or recoloured.
