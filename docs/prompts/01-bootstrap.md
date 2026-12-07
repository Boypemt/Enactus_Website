# Task 01 — Bootstrap the project

Read `CLAUDE.md` and `docs/PROJECT_BRIEF.md` first.

## Goal
An empty but correctly configured Astro + TypeScript + Tailwind v4 project that builds, with self-hosted fonts and the agreed folder layout. No visual design yet.

## Branch
`git switch -c chore/bootstrap` (the repo already exists, and `main` holds only the docs).

## Requirements
1. Scaffold Astro **into the current folder**. Do not create a subfolder and do not overwrite `docs/`, `CLAUDE.md` or `README.md` if they exist.
   - Use the "minimal/empty" template, TypeScript `strict`, and npm.
   - Add `"engines": { "node": ">=24" }` and an `.nvmrc` containing `24`.
2. Add Tailwind CSS v4 with `@tailwindcss/vite`.
   - Create `src/styles/global.css` with `@import "tailwindcss";` and an empty `@theme {}` block. Tokens come in task 03.
3. Install `@fontsource/ibm-plex-sans-thai` (weights 600, 700) and `@fontsource/sarabun` (weights 400, 600).
   - Import only those weights in `global.css`.
4. Set up `astro.config.mjs`:
   - `output: 'static'`
   - `site` set to a placeholder `https://enactus-cmu.vercel.app`, with a comment to change it later
   - `trailingSlash: 'never'`
   - the Tailwind vite plugin
5. Create the folder layout from CLAUDE.md. Use `.gitkeep` files for any folder that is still empty.
6. Create a temporary `src/pages/index.astro` that imports `global.css` and shows "Enactus CMU" in each font, so the fonts can be checked.
7. Add npm scripts:
   - `dev`, `build` and `preview`
   - `check` (`astro check`)
   - `test` (a Vitest placeholder that passes; Vitest itself is set up in task 02)
8. Write a `README.md` covering:
   - what the project is
   - Node 24
   - `npm install` and `npm run dev`
   - links to `docs/`
9. Update `.gitignore` to cover `node_modules`, `dist`, `.astro`, `.env*`, `.vercel` and `coverage`.

## Acceptance criteria
- `npm run build` and `npm run check` pass.
- `npm run dev` shows the test page with both fonts rendering in Thai and English.
- No Google Fonts requests appear in the network tab.

## Commit plan
1. `chore: scaffold astro project with strict typescript`
2. `chore: add node 24 engine and nvmrc`
3. `chore(deps): add tailwind v4 via vite plugin`
4. `chore(deps): self-host ibm plex sans thai and sarabun`
5. `chore: create folder layout`
6. `docs: add readme with setup steps`

## PR
Open a PR titled "chore: bootstrap Astro + TS + Tailwind v4 + fonts".
