# Enactus CMU website — rules for Claude Code

At the start of every task, read these files:
- `docs/PROJECT_BRIEF.md`: who the site is for and what it must do
- `docs/DESIGN_SYSTEM.md`: tokens, type and components (follow it exactly)
- `docs/CONTENT.md`: approved Thai/English copy and its sources

`docs/ROADMAP.md` lists the PR order. Task prompts live in `docs/prompts/`.

## Stack (agreed — ask before adding anything else)
- Astro (latest stable) + TypeScript `strict`. Static output (`output: 'static'`).
- Tailwind CSS v4 via `@tailwindcss/vite`. Theme tokens live in `src/styles/global.css` (`@theme`).
- Fonts: self-hosted with `@fontsource` (IBM Plex Sans Thai for headings, Sarabun for body). No Google Fonts CDN.
- Icons: Lucide. Use the official Astro package `@lucide/astro` if it installs; if it doesn't, copy only the SVGs you need into `src/icons/`.
- Astro built-in i18n: Thai is the default at `/`, English lives at `/en/`.
- Content: Astro content collections with zod schemas.
- Tests:
  - unit: Vitest + Astro Container API
  - e2e: Playwright + `@axe-core/playwright`
  - performance and accessibility budgets: Lighthouse CI (`@lhci/cli`)
- Lint and format: ESLint (`eslint-plugin-astro`, `typescript-eslint`, astro jsx-a11y config), Prettier with `prettier-plugin-astro` and `prettier-plugin-tailwindcss`.
- Commit tooling: Husky, lint-staged, commitlint (conventional).
- Runtime and CI: Node 24, GitHub Actions. Hosting is Vercel (static).
- Avoid client-side JavaScript. Use an Astro island only where interaction truly needs it (the mobile menu can use a small inline script or `<details>`).

## Golden rules
1. **Never invent facts.** Do not make up any of these: numbers, dates, names, quotes, testimonials, member photos, partner logos or social links. All copy comes from `docs/CONTENT.md`. If a piece of data is missing, the component **renders nothing** for that block. Never show "lorem ipsum" or "coming soon" filler on a real page. List each missing piece in `docs/CONTENT_GAPS.md`.
2. **Content is data.** Text lives in content collections (`src/content/`), `src/data/*.ts` and `src/i18n/{th,en}.json`. Components only render props. No Thai or English sentence is hard-coded in a component.
3. **One component per pattern.** Use a primitive from `src/components/ui/` for every button, link button, card, badge, section header and so on.
   - If you need something a primitive can't do, add a variant or prop to that primitive. Never copy its classes into a new place.
   - Before writing new markup, search `src/components/` first.
4. **Tokens only.** Never write a raw hex or arbitrary value (`text-[#123456]`, `mt-[37px]`) in a component. Use the tokens in `@theme`, and add a token if one is truly missing.
5. **Built for community members on phones.**
   - Write plain Thai and explain jargon the first time it appears.
   - Body text is at least 18px; tap targets are at least 48px.
   - Design for a 360px-wide screen first.
6. **Accessibility:** WCAG 2.2 AA.
   - One `h1` per page, logical heading order, landmarks, and a skip link.
   - Visible focus rings; `prefers-reduced-motion` respected.
   - Every image has Thai or English alt text that matches the page language.
7. **Trademark.** Use the Enactus logo only from the official files the team provides in `src/assets/brand/`, and never redraw or recolour it. Until those files exist, show the text wordmark "Enactus CMU".
8. **Sources.** Every award or factual claim on the site shows a small "ที่มา / Source" link (the `SourceLink` component) to the news page listed in CONTENT.md.

## Folder layout
```
src/
  components/
    ui/          primitives: Button, Container, Section, SectionHeader, Card, Badge, Icon, SmartImage, SourceLink, Timeline, Accordion
    layout/      Header, Footer, LanguageSwitcher, SkipLink, MobileNav
    sections/    page sections built from ui primitives (Hero, AwardsStrip, AudiencePaths, ...)
  content/       content collections (projects/, awards/) + content.config.ts
  data/          site.ts (contact, social links, partners) — typed, empty values allowed
  i18n/          th.json, en.json, utils.ts (t(), getLocale(), localized paths)
  layouts/       BaseLayout.astro (SEO head, fonts, skip link, header/footer)
  pages/         index, about, projects/, achievements, join, contact, 404 (+ en/ mirror)
  styles/        global.css (@theme tokens, base layer)
  assets/        images (processed by astro:assets), brand/ (official logos only)
tests/
  unit/          Vitest + Container API
  e2e/           Playwright + axe
```

## Git workflow (mandatory)
- **Never commit to `main`.** Make one branch per task: `feat/…`, `fix/…`, `chore/…`, `docs/…`, `test/…`.
- **Make small, frequent commits**, each one logical change. Follow the prompt's commit plan, and split any commit that grows past about 200 changed lines.
- Use Conventional Commits, e.g. `feat(ui): add Button component with variants`.
  Scopes: `app, ui, layout, sections, content, i18n, seo, ci, deps, docs, lib, test`.
- Before every commit (once the scripts exist), run: `npm run lint && npm run check && npm test -- --run`.
- When the task is finished:
  - Push the branch and open a PR with `gh pr create`, filling in `.github/pull_request_template.md`.
  - If `gh` is unavailable, print the PR title and body instead.
  - Never merge a PR yourself.
- **Destructive git commands need my permission first**, every time. This means `reset --hard`, `checkout -- .`, `restore .`, `clean -fd`, `push --force`, `branch -D` and `rebase` on shared branches.

## Definition of done
- Lint, `astro check`, unit tests and `npm run build` all pass.
- Every UI string exists in both `th.json` and `en.json`.
- The page is checked at 360px and 1280px widths, and keyboard-only navigation works.
- New logic has tests.

Finish with a summary: what changed, the list of commits, and what I should check by hand.
