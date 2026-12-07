# Task 02 — Quality tooling and CI

Read `CLAUDE.md` first.

## Goal
Make every commit and every PR checked automatically, so quality can't slip later.

## Branch
`chore/quality-ci`

## Requirements
1. **ESLint** (flat config): `eslint-plugin-astro` with its `jsx-a11y-recommended` config, and `typescript-eslint` strict.
   - Rule: forbid raw hex colours and arbitrary Tailwind values in `.astro`/`.ts` files under `src/components` and `src/pages`.
     - Use `no-restricted-syntax`, or a tiny custom rule, that matches `#[0-9a-fA-F]{3,8}` and `-\[` inside class strings.
     - `src/styles/` is allowed.
2. **Prettier** with `prettier-plugin-astro` and `prettier-plugin-tailwindcss`.
   - Add `npm run format` and `npm run format:check`.
3. **Vitest** with Astro's `getViteConfig`, plus one example test that renders a tiny component with the Astro **Container API**.
   - Script: `npm test`.
4. **Husky + lint-staged**:
   - pre-commit: eslint + prettier on staged files
   - commit-msg: commitlint (`@commitlint/config-conventional`)
   - pre-push: block direct pushes to `main` with a clear message
5. **PR template** at `.github/pull_request_template.md` with these sections:
   - What & why
   - Screenshots (360px and 1280px, TH and EN)
   - How to test
   - Checklist (copy the "Review checklist" from `docs/ROADMAP.md`)
6. **GitHub Actions** `ci.yml`, running on pull_request and on push to main:
   - Node 24 with npm cache
   - `npm ci`, then `lint`, then `format:check`, then `check`, then `test -- --run`, then `build`
   - Upload `dist` as an artifact
7. Add a `CONTRIBUTING.md` (short) that points to CLAUDE.md for the git rules.

## Acceptance criteria
- A commit with a bad message, e.g. `update stuff`, is rejected locally.
- `git push origin main` is blocked by the hook.
- A test file containing `text-[#ff0000]` fails lint. Remove it after proving the rule works.
- CI is green on the PR.

## Commit plan
1. `chore(ci): add eslint with astro, a11y and typescript rules`
2. `chore(ci): forbid raw colours and arbitrary values in components`
3. `chore(ci): add prettier with astro and tailwind plugins`
4. `test: set up vitest with astro container api`
5. `chore(ci): add husky, lint-staged and commitlint`
6. `chore(ci): block direct pushes to main`
7. `chore(ci): add pull request template`
8. `chore(ci): add github actions workflow`
9. `docs: add contributing guide`

## PR
Open a PR titled "chore(ci): lint, format, commit hooks, tests and CI".
