## What & why

<!-- One or two sentences: what changed, and which task or prompt it comes from
     (e.g. docs/prompts/04-ui-primitives.md). -->

## Screenshots

Attach both widths, in both languages. If this PR changes nothing visual, say so
and delete the table.

|                  | 360px (phone) | 1280px (desktop) |
| ---------------- | ------------- | ---------------- |
| Thai (`/`)       |               |                  |
| English (`/en/`) |               |                  |

## How to test

```sh
npm ci
npm run dev
```

<!-- Then: which pages to open, what to click, what should happen. -->

## Checklist

From the review checklist in `docs/ROADMAP.md`:

- [ ] Commits are small and each message explains one change
- [ ] CI is green and the Vercel preview opens
- [ ] Checked at phone width (360px) and with the keyboard only (Tab / Enter / Esc)
- [ ] No repeated markup: buttons, cards and headers come from `ui/` components
- [ ] No made-up facts; every new claim has a source in `docs/CONTENT.md`
- [ ] Both TH and EN versions look right

And from the definition of done in `CLAUDE.md`:

- [ ] `npm run lint`, `npm run format:check`, `npm run check`, `npm test -- --run`
      and `npm run build` all pass
- [ ] Every new UI string exists in both `src/i18n/th.json` and `src/i18n/en.json`
- [ ] New logic has tests
- [ ] Anything still missing is listed in `docs/CONTENT_GAPS.md`
