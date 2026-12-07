# Roadmap — one prompt = one branch = one PR

Merge each PR into `main` before starting the next one. Keep squash-merge OFF so the small commits stay.
Once PR 02 is merged, Vercel gives every PR a preview link and turns `main` into production.

| # | Branch | PR title | Prompt | Depends on |
|---|---|---|---|---|
| 01 | `chore/bootstrap` | chore: bootstrap Astro + TS + Tailwind v4 + fonts | `prompts/01-bootstrap.md` | — |
| 02 | `chore/quality-ci` | chore(ci): lint, format, commit hooks, tests and CI | `prompts/02-quality-ci.md` | 01 |
| 02b | `test/site-check` | test: automatic site check with crawler, axe and screenshots | `prompts/02b-site-check.md` | 02 |
| 03 | `feat/design-tokens` | feat(ui): design tokens, base styles and styleguide page | `prompts/03-design-tokens.md` | 02b |
| 04 | `feat/ui-primitives` | feat(ui): core UI primitives (Button, Section, Card…) | `prompts/04-ui-primitives.md` | 03 |
| 05 | `feat/i18n-layout` | feat(layout): TH/EN routing, base layout, header, footer | `prompts/05-i18n-layout.md` | 04 |
| 06 | `feat/content-model` | feat(content): collections, schemas and verified data | `prompts/06-content-model.md` | 05 |
| 07 | `feat/home` | feat(sections): home page | `prompts/07-home.md` | 06 |
| 08 | `feat/about` | feat(app): about page | `prompts/08-about.md` | 07 |
| 09 | `feat/projects` | feat(app): projects list and WhyWaste page | `prompts/09-projects.md` | 07 |
| 10 | `feat/achievements` | feat(app): achievements page | `prompts/10-achievements.md` | 07 |
| 11 | `feat/join-contact` | feat(app): join and contact pages | `prompts/11-join-contact.md` | 07 |
| 12 | `feat/seo` | feat(seo): sitemap, meta, OG images, structured data | `prompts/12-seo.md` | 08–11 |
| 13 | `test/e2e-a11y` | test: e2e, accessibility and Lighthouse budgets | `prompts/13-e2e-a11y.md` | 12 |
| 14 | `docs/editing-content` | docs: how the team updates content | `prompts/14-editing-content.md` | 13 |

PRs 08–11 are independent of each other. You may do them in any order.

## Milestones to show the team
- **M1 (after 05):** a live site with header, footer and TH/EN switch, plus the styleguide page.
- **M2 (after 07):** a home page good enough to show the team lead. Ask for photos and links here.
- **M3 (after 11):** all pages are done, ready for content review by the team.
- **M4 (after 13):** launch-ready (only the "Blocks launch: Yes" items in CONTENT_GAPS.md remain).

## Review checklist for every PR (you, before merging)
- [ ] Commits are small and each message explains one change
- [ ] CI is green and the Vercel preview opens
- [ ] `site-check` report has no errors (ask Claude to read `site-check/report.md` and the screenshots)
- [ ] Checked at phone width (360px) and with the keyboard only (Tab / Enter / Esc)
- [ ] No repeated markup: buttons, cards and headers come from `ui/` components
- [ ] No made-up facts; every new claim has a source in CONTENT.md
- [ ] Both TH and EN versions look right
