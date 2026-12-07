# Task 12 — SEO, sharing previews and structured data

Read `CLAUDE.md` first.

## Goal
The site shows up properly on Google, and when someone shares a link in LINE or Facebook it shows a good preview card.

## Branch
`feat/seo`

## Requirements
1. Add `@astrojs/sitemap` with i18n alternates. Exclude `/styleguide`.
2. Add `robots.txt` that allows all and links the sitemap.
3. Open Graph and Twitter meta in BaseLayout: title, description, `og:locale` (`th_TH` / `en_US`) plus `og:locale:alternate`, `og:image` (1200×630) and `og:site_name`.
4. **OG images:** generate them at build time with `satori` + `@resvg/resvg-js`, or use static PNGs if that's simpler.
   - Design: a yellow background, the page title in IBM Plex Sans Thai 700 in ink, "Enactus CMU" at the bottom, and the leaf midrib motif.
   - Make one per page per locale.
   - Ask me before adding satori if you think static images are better.
5. JSON-LD:
   - `Organization` on home: name, url, `parentOrganization` CMU, `sameAs` from the social links that exist
   - `BreadcrumbList` on inner pages
6. Favicon set: SVG favicon (a simple yellow leaf with a forest midrib, not the Enactus logo), `apple-touch-icon` and `site.webmanifest` with `theme_color` set to yellow.
7. Write meta descriptions for every page in both languages: 120–155 characters, plain language, in i18n.

## Acceptance criteria
- Facebook Sharing Debugger and LINE link preview show the correct image and title. Test on the Vercel preview URL.
- The sitemap lists every TH and EN page with hreflang.
- Lighthouse SEO is at least 95 on every page.

## Commit plan
1. `feat(seo): add sitemap with i18n alternates`
2. `feat(seo): add robots.txt`
3. `feat(seo): add open graph and twitter meta`
4. `feat(seo): generate og images per page`
5. `feat(seo): add organization and breadcrumb json-ld`
6. `feat(seo): add favicon set and web manifest`
7. `feat(i18n): add meta descriptions for all pages`

## PR
Open a PR titled "feat(seo): sitemap, meta, OG images, structured data". Include screenshots of an OG image in each language.
