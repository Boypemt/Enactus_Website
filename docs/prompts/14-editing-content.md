# Task 14 — Content editing guide for the team

Read `CLAUDE.md`, `docs/CONTENT_GAPS.md` and the content model from task 06 first.

## Goal
Team members who don't code can add a photo, an award, a project or a social link by following one Thai guide, using the GitHub web editor, without breaking the site.

## Branch
`docs/editing-content`

## Requirements
1. Write `docs/EDITING_CONTENT.md` **in Thai**, with short English headings. It covers:
   - **How it works:** edit a file on GitHub, open a PR, check the Vercel preview, then merge. Include screenshots or step lists.
   - **Recipes**, each with a copy-paste template:
     - add the social links and email (`src/data/site.ts`)
     - set the recruitment form link
     - add or replace the hero photo: the size, AVIF/WebP export, and writing alt text
     - add photos to a project
     - add results to a project; a source is required, and the guide explains why
     - add a new award; a source is required
     - add a new project in both languages
     - turn on "how we work" after the team confirms it
     - update the exact Enactus yellow from the logo file
   - **Rules:**
     - never invent numbers
     - get consent for photos of people
     - use the Enactus logo only from official files
   - **What the error messages mean:** common zod or `astro check` failures and how to fix them.
2. Add a GitHub issue template `content-update.yml`: a form with fields for page, change, source link and photos.
3. Update `README.md` to link to the guide.

## Acceptance criteria
- A teammate can follow the "add social links" recipe by themselves, and CI passes.

## Commit plan
1. `docs: add thai content editing guide`
2. `docs: add content update issue template`
3. `docs: link editing guide from readme`

## PR
Open a PR titled "docs: how the team updates content".
