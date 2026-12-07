# Task 09 — Projects list and project detail (WhyWaste)

Read `CLAUDE.md` and the **Projects** section of `docs/CONTENT.md` first.

## Goal
A projects list that works with 1 project now and 10 later, plus a detail page that tells the story as problem → approach → community → results.

## Branch
`feat/projects`

## Requirements
1. `/projects` and `/en/projects`:
   - Use PageHero, then a list from `getProjects(locale)`.
   - Show one large ProjectCard per project: image or forest leaf panel, title, year Badge, status Badge, summary, community name.
   - Use the `Card` primitive and add a `size="feature"` variant to it if needed. Do not make a new card.
   - With 1 project the layout must not look empty: a single wide feature layout is fine. With 3 or more, use a 2-column grid on desktop.
2. Detail pages are generated with `getStaticPaths` from the collection: `/projects/[slug]` and `/en/projects/[slug]`.
3. Detail page layout, top to bottom:
   - PageHero with the project title and summary
   - A facts row: year, community, province, status, with icons
   - **Problem**, then **Approach** (render the markdown body if present, otherwise the frontmatter text). Explain jargon in place, as written in CONTENT.md.
   - **Community** block: name and place. Show the district only if present.
   - **Results**: render only if `results` exists. Each result is a `Stat` with its source.
   - **Recognition**: the linked awards as rows with SourceLinks
   - **Photos**: a simple gallery, only if `images` exist. Use SmartImage, lazy loaded, in 2 columns on mobile.
   - Sources list at the bottom
   - CtaBand
4. Add a "back to projects" TextLink at the top of the detail page.

## Acceptance criteria
- Adding a dummy project file locally (do not commit it) makes a new page appear with no code change, and the grid switches layout.
- With no results and no images, the WhyWaste page shows no empty headings.

## Commit plan
1. `feat(ui): add feature size to Card`
2. `feat(sections): add ProjectCard`
3. `feat(app): add projects list page in th and en`
4. `feat(sections): add project facts row`
5. `feat(sections): add project story blocks`
6. `feat(sections): add optional results and gallery`
7. `feat(app): add project detail pages with static paths`

## PR
Open a PR titled "feat(app): projects list and WhyWaste page".
