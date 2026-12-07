# Task 07 — Home page

Read `CLAUDE.md`, `docs/DESIGN_SYSTEM.md` (hero wireframe, "What we deliberately avoid") and the **Home** section of `docs/CONTENT.md` first.

## Goal
In 10 seconds, the home page should tell a villager on a phone, and a sponsor on a laptop, who we are, that we're real, and what to do next.

## Branch
`feat/home`

## Requirements
Build each block as a component in `src/components/sections/`, composed only from `ui/` primitives. Then assemble `src/pages/index.astro` and `src/pages/en/index.astro`. Both pages should be thin: they only pass the locale and data.

1. **Hero**
   - Section tone: yellow.
   - Content: the kicker, the `h1`, the lead, then two Buttons (primary and secondary) linking to projects and join.
   - LeafFrame on the right on desktop, and below the buttons on mobile.
   - It uses `src/assets/images/hero.*` if the file exists. Use `import.meta.glob` so a missing file means no image rather than a build error.
   - The hero image must be `priority` (no lazy load) and have an explicit width and height to avoid layout shift.
2. **AwardsStrip**
   - Section tone: paper.
   - Shows the three awards from `getAwards()`.
   - Each one is a row (not a card) with: a year Badge, the award text, and a SourceLink.
   - Rows are separated by `line` dividers. On desktop they sit side by side in three columns with vertical dividers.
3. **WhatIsEnactus**
   - Section tone: mist.
   - A SectionHeader followed by the body paragraph.
   - The En / Act / Us meaning as a short definition list (`<dl>`). Do not use all-caps or decorative numbers.
   - SourceLinks.
4. **AudiencePaths**
   - Section tone: paper.
   - Three rows, each with: an icon (Lucide: `home`/`users`/`handshake`, or the nearest equivalent), a title, one sentence and a Button (ghost or secondary).
   - These are three plain blocks. Do **not** wrap them in identical shadowed cards.
5. **FeaturedProject**
   - Section tone: mist.
   - WhyWaste presented image-first, with its title, summary, community name and award badges, plus a Button to the project page.
   - Without an image, use a forest panel that shows the leaf midrib motif, so it still looks intentional.
6. **HowWeWork**
   - Uses the Steps component (numbered, because it is a real sequence).
   - Render it only if `site.flags.showHowWeWork` is true. It is false by default.
7. **CtaBand**
   - Section tone: forest.
   - The actions from CONTENT.md.
8. Page `title` and `description` for SEO come from i18n keys.

## Design guardrails
- **Spend boldness in one place:** the yellow hero with the LeafFrame. Everything below is calm, using paper and mist with plenty of whitespace.
- No fade-in-on-scroll and no hover-lift on blocks. Links and buttons get colour or underline transitions only.
- Do not use these template patterns: an eyebrow above every section, `·` meta strings, or a `→` appended to buttons.

## Acceptance criteria
- At 360px the hero `h1` is fully visible with both buttons above the fold, on a 360×740 viewport.
- Lighthouse mobile run locally: Performance ≥ 90 and Accessibility ≥ 95.
- Both `/` and `/en/` render the correct language, including the years (2568 vs 2025).

## Commit plan
1. `feat(sections): add Hero with LeafFrame`
2. `feat(sections): add AwardsStrip with sources`
3. `feat(sections): add WhatIsEnactus`
4. `feat(sections): add AudiencePaths`
5. `feat(sections): add FeaturedProject`
6. `feat(sections): add HowWeWork behind flag`
7. `feat(app): assemble home page in th and en`

## PR
Open a PR titled "feat(sections): home page". Include screenshots at 360px and 1280px, for both TH and EN.
