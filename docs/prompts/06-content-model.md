# Task 06 — Content collections, schemas and verified data

Read `CLAUDE.md` (golden rules 1 and 2) and all of `docs/CONTENT.md` first.

## Goal
Every project, award and source becomes validated data. Pages later only query it. A missing value must never be shown as an empty field.

## Branch
`feat/content-model`

## Requirements
1. Write `src/content.config.ts` with zod schemas. Every Thai/English text field is `{ th: string, en: string }` unless noted.
   - **sources** (`src/content/sources.json`, file loader): `id` (S1…S8), `title`, `url` (url), `publisher`, `date?`.
   - **awards** (`src/content/awards/*.json`):
     - fields: `id`, `date` (ISO), `eventDates?` (text), `event`, `place`, `result`, `grant?`, `sources: reference('sources')[]` (min 1), `projectId?`, `outcomeNote?`
     - a refine rule: the result text must not include the word "ชนะ"/"won" unless the entry has `verifiedOutcome: true`
   - **projects** (`src/content/projects/`, glob loader, markdown one file per locale `whywaste.th.md` / `whywaste.en.md` with frontmatter):
     - fields: `slug`, `locale`, `title`, `year`, `status` (`active|completed|planned`), `summary`, `problem`, `approach`, `community {name, district?, province}`, `results?: {value, label, source: reference('sources')}[]`, `images?: {src: image(), alt}[]`, `awards?: reference('awards')[]`, `sources: reference('sources')[]`
   - **timeline** (`src/content/timeline.json`): `date`, `title`, `body?`, `sources[]`.
2. Fill the data **only** from CONTENT.md: sources S1–S8, the three awards, the WhyWaste project in both locales, and the three timeline items.
   - Leave `district` and `results` **absent** (not empty strings).
   - Leave `images` absent until the team sends photos.
3. Add query helpers in `src/lib/content.ts`:
   - `getProjects(locale)`
   - `getProject(slug, locale)`
   - `getAwards()`, sorted newest first
   - `getTimeline()`
   - `getSources(ids)`

   Each returns objects already localised to the current locale (plain strings), so components never pick `.th`/`.en` themselves.
4. Unit tests:
   - every award has at least one source, and every source URL is https
   - the th and en project files have the same slug and award references
   - the helpers return localised strings

## Acceptance criteria
- `astro check` fails if someone adds an award without a source (test this, then revert).
- No `TODO`, `lorem` or empty string appears in content data. Add a test that scans `src/content` for these.

## Commit plan
1. `feat(content): add sources collection with verified links`
2. `feat(content): add awards schema and 2025 awards`
3. `feat(content): add projects schema`
4. `feat(content): add whywaste project in th and en`
5. `feat(content): add timeline data`
6. `feat(content): add localised query helpers with tests`
7. `test(content): guard against empty and placeholder content`

## PR
Open a PR titled "feat(content): collections, schemas and verified data". In the PR body, list every value that was left out on purpose, pointing to CONTENT_GAPS.md.
