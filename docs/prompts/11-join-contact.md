# Task 11 — Join and Contact pages

Read `CLAUDE.md` and the **Join us** and **Contact** sections of `docs/CONTENT.md` first.

## Goal
Both pages must always give the visitor a clear next step, even while the team's social links and recruitment form are still missing.

## Branch
`feat/join-contact`

## Requirements
1. **Join** (`/join`, `/en/join`):
   - PageHero.
   - "What you'll do and learn": a 2×2 list with Lucide icons.
   - "Who can join": render only if `site.join.whoCanJoin` exists. Add this optional field to site data now, leave it empty, and add a gap entry.
   - **How to apply** uses the exact fallback chain from CONTENT.md:
     1. If `recruitment.formUrl` exists, show an external Button.
     2. Otherwise, if social links exist, show the note plus the social links.
     3. Otherwise, show a Button to `/contact`.
   - FAQ: an Accordion. Each item has an optional `answer`, and items without an answer are not rendered.
2. **Contact** (`/contact`, `/en/contact`):
   - PageHero.
   - **Team channels**: a `ContactChannel` row component for each existing social link or email, showing an icon, a label, the handle/address and an action Button ("เปิด Facebook", "ส่งอีเมล" and so on). Email uses `mailto:`.
   - If none exist yet, show the message "ช่องทางติดต่อของทีมกำลังจะเพิ่มเร็ว ๆ นี้ ระหว่างนี้ติดต่อผ่านกองพัฒนานักศึกษา มช. ได้" / "Team channels are being added. Meanwhile, contact us through the CMU Student Development Division." Add both strings to i18n.
   - **Related organisations**: the two partners from site data, with their contact links (`mailto:`, `tel:`).
   - Do **not** build a form that sends data anywhere.
3. Put a small comment in site data warning that the "CMU Enactus" Facebook page belongs to a US university.

## Acceptance criteria
- Toggle the site data locally to test all three join states and both contact states. Add unit tests for the fallback logic, which lives in a pure function in `src/lib/`.
- Every `tel:` and `mailto:` link works on mobile.

## Commit plan
1. `feat(layout): add optional join and recruitment fields to site data`
2. `feat(lib): add join call-to-action fallback logic with tests`
3. `feat(app): add join page in th and en`
4. `feat(sections): add ContactChannel row`
5. `feat(app): add contact page in th and en`

## PR
Open a PR titled "feat(app): join and contact pages". Include screenshots of the fallback states.
