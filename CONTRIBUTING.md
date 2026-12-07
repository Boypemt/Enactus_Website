# Contributing

**[CLAUDE.md](CLAUDE.md) is the rulebook.** It holds the agreed stack, the
golden rules about content and tokens, the git workflow and the definition of
done. Read it before you change anything; this file only tells you how to get
set up and what the tooling will stop you doing.

## Setup

```sh
nvm use        # Node 24, from .nvmrc
npm install    # also installs the git hooks, via the "prepare" script
npm run dev
```

If you clone and run `npm ci` instead, the hooks are installed the same way.

## Before you push

```sh
npm run lint
npm run format:check
npm run check
npm test -- --run
npm run build
```

CI runs exactly these, in this order, on every pull request, and then the site
check:

```sh
npm run site:check
```

That crawls every page, checks it for broken links, accessibility, overflow at
360px and more, and writes `site-check/report.md` plus a screenshot of every
page. Read the report before you ask for review. The README explains it in
full under [Site check](README.md#site-check).

## What the hooks enforce

| Hook         | What it does                                                     |
| ------------ | ---------------------------------------------------------------- |
| `pre-commit` | `eslint --fix` and `prettier --write` on staged files            |
| `commit-msg` | commitlint: Conventional Commits, with the scopes from CLAUDE.md |
| `pre-push`   | refuses any push to `main`                                       |

### Commit messages

Conventional Commits, for example:

```text
feat(ui): add Button component with variants
fix(layout): keep the mobile menu focus trap on Esc
docs: explain how the team edits content
```

Allowed scopes: `app`, `ui`, `layout`, `sections`, `content`, `i18n`, `seo`,
`ci`, `deps`, `docs`, `lib`, `test`. The scope is optional; the type is not.

### Branches and pull requests

One task, one branch, one pull request. Branch names are `feat/…`, `fix/…`,
`chore/…`, `docs/…` or `test/…`. Never commit to `main`, and never merge your
own pull request — the team lead does that.

### The tokens-only lint rule

ESLint fails on a raw hex colour (`#1E3A2B`) or an arbitrary Tailwind value
(`mt-[37px]`, `text-[#123456]`) anywhere in `src/components`, `src/pages` or
`src/layouts`. Use a token from `@theme` in [src/styles/global.css](src/styles/global.css),
and add a token there if one is genuinely missing. `src/styles/` is exempt,
because that is where the tokens are defined.

## Content

Never invent a number, date, name, quote, photo, logo or link. Approved copy
lives in [docs/CONTENT.md](docs/CONTENT.md); anything still missing goes in
[docs/CONTENT_GAPS.md](docs/CONTENT_GAPS.md) and the component renders nothing
for it in the meantime.

## Tests

Unit tests live in `tests/unit/` and use Vitest with the Astro Container API;
see [tests/unit/container.test.ts](tests/unit/container.test.ts) for the shape.
End-to-end and accessibility tests arrive in task 13.
