# Task 04 — Core UI primitives

Read `CLAUDE.md` and the **Component inventory** in `docs/DESIGN_SYSTEM.md` first.

## Goal
Build the reusable components in `src/components/ui/` once, so pages never repeat button, card or heading markup.

## Branch
`feat/ui-primitives`

## Requirements
Build each component listed in the inventory with exactly the props and variants given there.

1. Every component:
   - has a typed `Props` interface
   - uses tokens only
   - spreads extra attributes (`...rest`) onto its root element
   - accepts `class` and merges it last
2. Create `src/lib/cx.ts`, a tiny class joiner (no new dependency), and a `variants` helper:
   - a typed map from variant to classes
   - it fails type-check when someone passes a variant that doesn't exist
3. Component-specific details:
   - **Button:** link vs button behaviour; external links get a new-tab label for screen readers; icons through `Icon`; `aria-disabled` support for links.
   - **Section:** owns the background and text colour for each tone, and adds `.on-dark` for the forest tone.
   - **Card:** stretched-link pattern, so the whole card is clickable with only one focusable element.
   - **SmartImage:** a wrapper around `astro:assets` `<Picture>` with `formats={['avif','webp']}`; `alt` is required; renders nothing when `src` is missing.
   - **LeafFrame:**
     - The leaf shape is an inline SVG `clipPath`, with a separate SVG path for the midrib stroke.
     - The midrib draws once (stroke-dashoffset animation, about 900ms) only under `prefers-reduced-motion: no-preference`.
     - Without an image, it renders a filled forest leaf.
     - Design the leaf yourself: asymmetric and organic, not a perfect ellipse. Check that it looks good at 280px and 480px wide.
   - **Stat:** the `source` prop is required by its type.
   - **Accordion:** `<details>/<summary>` with a custom marker icon; the `summary` is at least 48px tall.
   - **Icon:** use Lucide (see the CLAUDE.md stack note). Decorative by default.
4. Add every component, in all its variants, to `src/pages/styleguide.astro`, each in its own section.
5. Write unit tests with the Container API for Button (link vs button, external), SmartImage (missing src renders nothing), Stat (type test with `// @ts-expect-error` when source is missing) and Accordion.

## Acceptance criteria
- Nothing in `src/components/ui/` repeats another component's class string.
- Every interactive element is at least 48px tall and has a visible focus ring on paper, mist, yellow and forest.
- The styleguide shows every variant, and keyboard-only navigation works through it.

## Commit plan
(one component per commit, tests in the same commit)
1. `feat(ui): add cx and variants helpers`
2. `feat(ui): add Icon component`
3. `feat(ui): add Button with variants and external link handling`
4. `feat(ui): add TextLink`
5. `feat(ui): add Container and Section with tones`
6. `feat(ui): add Heading and SectionHeader`
7. `feat(ui): add Card with stretched link`
8. `feat(ui): add Badge`
9. `feat(ui): add SmartImage`
10. `feat(ui): add LeafFrame signature component`
11. `feat(ui): add SourceLink and Stat`
12. `feat(ui): add Timeline and Steps`
13. `feat(ui): add Accordion`
14. `feat(ui): add CtaBand`
15. `feat(ui): show all primitives on styleguide page`

## PR
Open a PR titled "feat(ui): core UI primitives". Include styleguide screenshots, especially LeafFrame with and without a photo.
