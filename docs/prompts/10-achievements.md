# Task 10 — Achievements page

Read `CLAUDE.md` and the **Achievements** section of `docs/CONTENT.md` first.

## Goal
A trustworthy record of awards. Each entry is factual, dated and linked to its source, with no exaggeration.

## Branch
`feat/achievements`

## Requirements
1. Use PageHero, then group the awards by year (newest first) from `getAwards()`.
2. Each award is a row with:
   - the date (localised: "7 มิ.ย. 2568" / "7 Jun 2025")
   - the event name
   - the place (with an icon)
   - the result, as the strongest text
   - the grant, if present
   - SourceLinks
   - a link to the related project, if `projectId` is set
3. Below the list, add the small note about the president's congratulations, with its source.
4. Reuse AwardsStrip's row markup by extracting an `AwardRow` component in `sections/`. Then refactor AwardsStrip to use it, so the markup exists in one place only.
5. If `outcomeNote` is absent for the World Cup entry, show nothing about the result of that round.

## Acceptance criteria
- AwardsStrip on the home page and this page use the same `AwardRow`.
- Dates format correctly in both locales. Add a unit test for the date formatting helper.

## Commit plan
1. `refactor(sections): extract AwardRow from AwardsStrip`
2. `feat(i18n): add localised date formatting with tests`
3. `feat(app): add achievements page in th and en`

## PR
Open a PR titled "feat(app): achievements page".
