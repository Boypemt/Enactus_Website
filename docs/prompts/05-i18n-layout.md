# Task 05 — TH/EN routing, base layout, header and footer

Read `CLAUDE.md`, `docs/DESIGN_SYSTEM.md` (layout components) and the **Global** table in `docs/CONTENT.md` first.

## Goal
Every page shares one layout. Thai is the default at `/`, English is at `/en/`, and switching language keeps you on the same page.

## Branch
`feat/i18n-layout`

## Requirements
1. Configure Astro i18n: `defaultLocale: 'th'`, `locales: ['th','en']`, `prefixDefaultLocale: false`.
2. Translation files and helpers:
   - `src/i18n/th.json` and `en.json` hold every key from the CONTENT.md **Global** table.
   - `src/i18n/utils.ts` provides:
     - `getLocale(Astro.url)`
     - `useT(locale)`, a typed `t(key)` where keys come from `th.json`, so a missing key is a type error
     - `localizePath(path, locale)`
     - `switchLocalePath(currentUrl, targetLocale)`
     - `formatYear(date, locale)`, which returns a พ.ศ. year for th and a CE year for en
   - Unit test all of these, including that every key in th.json exists in en.json.
3. `src/layouts/BaseLayout.astro`:
   - props `title`, `description`, `image?`, `noindex?`
   - `<html lang>` set from the locale
   - meta tags: charset, viewport, description, canonical, hreflang alternates (th, en, x-default → th) and a theme-color of yellow
   - loads `global.css`
   - renders SkipLink, Header, `<main id="main">` and Footer
4. `src/data/site.ts`:
   - A typed object with `social: { facebook?, instagram?, line?, email? }` (all empty for now)
   - `recruitment: { formUrl?, note? }`
   - `flags: { showHowWeWork: false }`
   - `partners`: CMU Student Development Division and Rakkaew Foundation, as text names, URLs and contact details from CONTENT.md
5. **Header**, built from ui primitives:
   - left: the text wordmark "Enactus CMU", linking home
   - nav links for the six pages, with `aria-current="page"` on the active one
   - LanguageSwitcher: "TH / EN", where the current language is not a link
   - a "ติดต่อเรา / Contact us" Button (primary, size md)
   - sticky, gaining `shadow-lift` only after scrolling. Use a tiny inline script with `IntersectionObserver` on a sentinel, not a scroll listener
6. **MobileNav** (below `md`):
   - a "เมนู" button opens a full-screen sheet with large links (at least 56px rows)
   - the language switch and the contact button sit at the bottom of the sheet
   - focus moves into the sheet and is trapped there; Esc and the close button close it and return focus
   - `aria-expanded` / `aria-controls` are set correctly
   - the body does not scroll while the sheet is open
7. **Footer** (forest tone):
   - the wordmark and tagline
   - the nav
   - social links, rendering only the ones that exist
   - the partners as text with links
   - the `footer.support` and `footer.disclaimer` lines
   - the copyright year
8. **404** pages in both languages, using the 404 keys.
9. Create stub pages for all routes in both locales. Each uses the layout and shows only its `h1` from CONTENT.md, so navigation can be tested.

## Acceptance criteria
- On `/about`, clicking EN goes to `/en/about`, and clicking TH goes back.
- Keyboard: Tab reaches the skip link first. The mobile menu opens and closes with the keyboard, and focus is returned to the menu button.
- There is no horizontal scroll at 360px.
- The site works with JavaScript disabled, except for the mobile menu. With no JS, nav links must still be reachable, e.g. by showing them in a `<details>` or the footer.

## Commit plan
1. `feat(i18n): configure astro i18n routing`
2. `feat(i18n): add translation files and typed t() helper with tests`
3. `feat(layout): add site data with empty social links and flags`
4. `feat(layout): add BaseLayout with seo head and hreflang`
5. `feat(layout): add SkipLink and LanguageSwitcher`
6. `feat(layout): add desktop Header`
7. `feat(layout): add accessible MobileNav`
8. `feat(layout): add Footer`
9. `feat(app): add 404 pages`
10. `feat(app): add stub pages for all routes in th and en`

## PR
Open a PR titled "feat(layout): TH/EN routing, base layout, header, footer". Include a short screen recording or screenshots of the mobile menu.
