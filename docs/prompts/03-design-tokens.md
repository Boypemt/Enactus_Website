# Task 03 — Design tokens, base styles and styleguide page

Read `CLAUDE.md` and **all of** `docs/DESIGN_SYSTEM.md` first.

## Goal
Put the design system into code as Tailwind v4 tokens, so every later component only uses tokens. Add a hidden styleguide page so the team can check colours and type on a phone.

## Branch
`feat/design-tokens`

## Requirements
1. In `src/styles/global.css` `@theme`, define:
   - **Colours:** every colour token from DESIGN_SYSTEM.md, named exactly the same (`--color-yellow`, `--color-forest`, …). Put a comment on `--color-yellow` saying it must be eyedropped from the official logo.
   - **Fonts:** `--font-heading: "IBM Plex Sans Thai", …` and `--font-body: "Sarabun", …`, each with sensible system fallbacks.
   - **Type scale:** the tokens from the table (`--text-body`, `--text-lead`, `--text-h1` … each with its `--line-height`). Use `clamp()` exactly as given.
   - **Radius:** `--radius-control: 10px` and `--radius-media: 16px`.
   - **Shadow:** `--shadow-lift`.
2. Add a base layer:
   - `html` uses the paper background, ink text, font-body, `text-body`, and `-webkit-text-size-adjust: 100%`.
   - Headings use font-heading at 700 and follow the scale.
   - Links get the leaf colour with an underline offset.
   - A global `:focus-visible` style: 3px leaf outline with a 2px offset. Add a `.on-dark` helper that switches the ring to yellow.
   - `@media (prefers-reduced-motion: reduce)` disables transitions and animations.
   - `::selection` uses yellow-soft.
3. Create `src/pages/styleguide.astro` (Thai only is fine):
   - `<meta name="robots" content="noindex">`, and exclude it from the sitemap later.
   - Show every colour token as a swatch with its name, hex, and contrast ratios against ink and paper. Compute the ratios in a small util `src/lib/contrast.ts`, with unit tests.
   - Show the type scale using real Thai sample text with tone marks (e.g. "ใช้ธุรกิจสร้างรายได้ให้ชุมชน ป่าไม้ ผู้ใหญ่บ้าน") at each size.
   - Show the radius and focus ring examples.
4. Replace the temporary index content with a simple placeholder heading in the new tokens.

## Acceptance criteria
- No raw hex values exist outside `global.css`.
- The styleguide shows that every text/background pair used in DESIGN_SYSTEM.md passes 4.5:1, and fails the pairs that are marked ❌.
- Thai tone marks are never clipped at any heading size (check `text-h1` on 360px).

## Commit plan
1. `feat(ui): add colour tokens`
2. `feat(ui): add font and type scale tokens`
3. `feat(ui): add radius and shadow tokens`
4. `feat(ui): add base layer, focus ring and reduced motion`
5. `feat(ui): add contrast ratio helper with tests`
6. `feat(ui): add styleguide page`

## PR
Open a PR titled "feat(ui): design tokens, base styles and styleguide page". Include screenshots of the styleguide at 360px.
