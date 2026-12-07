# Task 08 — About page

Read `CLAUDE.md` and the **About** section of `docs/CONTENT.md` first.

## Goal
Show where the team comes from: CMU support, a multidisciplinary team, and the Enactus network worldwide and in Thailand. Every claim on the page has a source.

## Branch
`feat/about`

## Requirements
1. **Page header.** Use a small `PageHero` section component, which every inner page will reuse:
   - Section tone: yellow, but shorter than the home hero.
   - Content: `h1` and lead only, with no LeafFrame.
   - Optionally a breadcrumb with Home > page.
2. **OurTeam** block:
   - the body text and its SourceLink
   - the founding-year line, rendered only if `site.about.foundedYear` exists
   - the team list, rendered only if a team collection exists (phase 2), so nothing is rendered now
3. **EnactusWorldwide** block:
   - the body text
   - the values as a simple 2×2 list on desktop and 1 column on mobile, each with a Thai label and the English word in a muted `lang="en"` span
   - SourceLinks
4. **EnactusThailand** block: the body text, where the three activities are a plain list. Add its SourceLink.
5. **OurJourney** block: the Timeline component fed by `getTimeline()`, with sources.
6. Finish the page with the CtaBand, reused from home.

## Acceptance criteria
- Each fact is followed by a SourceLink to the right source.
- `/about` and `/en/about` both render correctly. Years show as 2568 and 2025.
- PageHero is a reusable component, not copied markup.

## Commit plan
1. `feat(sections): add reusable PageHero`
2. `feat(sections): add OurTeam with optional founding year`
3. `feat(sections): add EnactusWorldwide and values`
4. `feat(sections): add EnactusThailand`
5. `feat(sections): add OurJourney timeline`
6. `feat(app): assemble about page in th and en`

## PR
Open a PR titled "feat(app): about page".
