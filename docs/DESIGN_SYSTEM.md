# Design system — Enactus CMU

## Idea in one line
**"จากใบไม้แห้ง สู่รายได้ชุมชน"**, which means "from dry leaves to community income".
The team's best-known work turns fallen forest leaves into plates. The look borrows from that story:
- Enactus yellow, used with confidence
- deep forest green
- clean paper white
- one signature shape: a **leaf-shaped photo frame**

Everything else stays quiet, so that the photos of real work and the plain Thai text carry the page.

### What we deliberately avoid (and why)
| Avoid | Why |
|---|---|
| Cream background + terracotta accent + serif display | It's the generic "AI template" look and has nothing to do with Enactus |
| A grid of identical rounded cards with soft grey shadows | It looks like a SaaS template. Use rows with dividers, image-led features and timelines instead |
| ALL-CAPS tracked eyebrow above every heading; `A · B · C` meta strings; `→` appended to every button | These are template tells. Only use a small label where it really carries information (e.g. a year on the timeline) |
| Fade-up animation on every section | It's distracting and feels cheap. There is **one** load moment (the hero leaf frame) and nothing else moves unless the user acts |
| Stock photos of smiling people | Visitors can tell, and it destroys trust. Use real team and community photos only, or no photo at all |

## Colour tokens
Define these in `src/styles/global.css` inside `@theme`, as `--color-*`.

| Token | Hex | Use |
|---|---|---|
| `yellow` | `#FFC20E` ⚠️ start value. Eyedrop the exact yellow from the official Enactus logo SVG once the team provides it, then update this one token | Hero field, primary button fill, highlights. **Never use it as text on white or paper.** |
| `yellow-deep` | `#F0B000` | Hover/active fill of a yellow button only. Derived from `yellow`, so re-derive it when the official yellow lands |
| `yellow-soft` | `#FFF3C4` | Soft backgrounds behind callouts |
| `forest` | `#1E3A2B` | Dark sections (join CTA, footer), headings on light backgrounds if needed |
| `forest-deep` | `#152A1E` | Hover/active fill of a forest button only |
| `leaf` | `#3D6B3F` | Links, icons, focus ring, small accents. It passes 4.5:1 on paper |
| `ink` | `#232421` | Body text |
| `ink-muted` | `#5A5C55` | Secondary text. It passes 4.5:1 on paper and mist |
| `paper` | `#FFFFFF` | Default page background |
| `mist` | `#F2F4EE` | Alternate section background (a cool green-grey, not cream) |
| `line` | `#DCE0D5` | Dividers and borders |

**Contrast rules**

Ratios measured with `contrastRatio()` in `src/lib/contrast.ts`, and shown live
on the styleguide page. Do not hand-edit them: change a token and re-read the
styleguide.

| Combination | Status | Ratio |
|---|---|---|
| ink on yellow | ✅ AA | 9.64:1 |
| paper on forest | ✅ AA | 12.39:1 |
| yellow on forest | ✅ AA | 7.65:1, so yellow text is allowed **only** on forest |
| yellow on white | ❌ | 1.62:1, never |
| ink on paper | ✅ AA | 15.60:1 |
| ink on mist | ✅ AA | 14.08:1 |
| ink-muted on paper | ✅ AA | 6.78:1 |
| ink-muted on mist | ✅ AA | 6.12:1 |
| leaf on paper | ✅ AA | 6.23:1 |
| leaf on mist | ✅ AA | 5.62:1 |
| ink-muted on yellow | ❌ | 4.12:1, under AA. Quiet text on a yellow band stays `ink` |
| leaf on yellow (as text) | ❌ | 3.84:1, under AA. A link on a yellow band is `forest` (7.65:1) |
| leaf on forest | ❌ | 1.90:1, never. A link on a forest band is `yellow` (7.65:1) |
| line on forest | ✅ AA | 9.23:1, the quiet text colour on a dark band |
| yellow-soft on forest | ✅ AA | 11.14:1, the link hover on a dark band |
| ink on yellow-deep | ✅ AA | 8.11:1 |
| paper on forest-deep | ✅ AA | 15.14:1 |
| yellow on forest-deep | ✅ AA | 9.34:1 |
| leaf on yellow (focus ring, not text) | ✅ 3:1 for UI | 3.84:1 |

`line` (#DCE0D5) on paper is **1.34:1**. That is fine for a plain divider, but
it is decorative only: never let it be the one thing that carries meaning, and
do not use it as the border of a control that has to be seen.

## Typography
| Role | Family | Weights | Notes |
|---|---|---|---|
| Headings, buttons, nav | **IBM Plex Sans Thai** | 600, 700 | Loopless, modern, institutional. It reads as "credible" |
| Body | **Sarabun** | 400, 600 | Looped (มีหัว), so older Thai readers read it easily. It's the familiar face of Thai official documents |

English text uses the same families; both include Latin glyphs.

**Scale.** Mobile first. Thai text needs extra line-height because of tone marks.

| Token | Size | Line-height |
|---|---|---|
| `text-body` | 1.125rem (18px) | 1.75 |
| `text-small` | 1rem | 1.6 |
| `text-lead` | clamp(1.25rem, 2.2vw, 1.5rem) | 1.6 |
| `text-h3` | clamp(1.375rem, 2.4vw, 1.625rem) | 1.35 |
| `text-h2` | clamp(1.75rem, 3.6vw, 2.5rem) | 1.3 |
| `text-h1` | clamp(2.25rem, 5.5vw, 3.75rem) | 1.25 (never below 1.2) |

- Keep line length at 65ch or less for body text (`max-w-prose`).
- Left-align everything except short centred CTA bands.
- Never use all-caps for Thai or for labels.

### Spacing around English inside Thai

Thai runs without spaces, so an English word, a number with a unit or a code
term set tight against Thai looks like part of the Thai word. Put **one space
on each side** of it, in the data as well as in prose:

| | Example |
|---|---|
| ✅ | `ค่าทั้งหมดอ่านจาก global.css โดยตรง` |
| ❌ | `ค่าทั้งหมดอ่านจากglobal.cssโดยตรง` |
| ✅ | `ความต่างของสี (contrast ratio) ต้องผ่าน AA` |
| ❌ | `ความต่างของสี(contrast ratio)ต้องผ่าน AA` |
| ✅ | `ตรวจที่ความกว้าง 360px ก่อน` |
| ❌ | `ตรวจที่ความกว้าง360pxก่อน` |

This applies to brackets around an English gloss too: the space goes outside
the bracket, not inside it. Keep the number and its unit together (`360px`,
`18px`, `65ch`) — the space is only on the outside.

The one place to leave the space out is where Thai punctuation already
separates the two, e.g. a word in Thai quotation marks. Do not add a space
before `,` `.` `)` in an English sentence.

In markup, each English or code run also carries `lang="en"` so a screen
reader switches voice. Write `{' '}` at the end of a JSX-style line rather
than relying on the newline, which Astro collapses away.

### Thai line breaks in headings and buttons

Thai is written without spaces between words, so a browser has to decide where
a line may break. The worry is that it splits a compound word and the heading
reads as two unrelated words, e.g. "สิ่งแวดล้อม" (environment) becoming
"สิ่ง" + "แวดล้อม".

**Measured first.** Chromium already breaks Thai at dictionary word boundaries
(it uses ICU's Thai dictionary). Across every phrase in `docs/CONTENT.md` that
we tested, at widths from 150px to 330px, it never split a compound word:

```
ใช้ธุรกิจแก้ปัญหาชุมชนและสิ่งแวดล้อม  @200px →  ใช้ธุรกิจแก้ | ปัญหาชุมชน | และสิ่งแวดล้อม
เราคุยกับผู้ใหญ่บ้าน                  @180px →  เราคุยกับ | ผู้ใหญ่บ้าน
```

**U+2060 WORD JOINER makes this worse, not better.** The joiner splits the text
run that the dictionary analyses, so Chromium loses the good break points on
both sides of it and falls back to breaking between characters:

```
ทีมนักศึกษามหาวิทยาลัยเชียงใหม่             @256px →  ทีมนักศึกษา | มหาวิทยาลัยเชียงใหม่
ทีมนักศึกษา⁠[U+2060]⁠มหาวิทยาลัยเชียงใหม่   @256px →  ทีม | นักศึกษา⁠มหาวิทยาลัย | เชียงใหม่
```

The joiner did not even keep the two parts together, and at `text-h2` on a
360px screen the same string **overflowed horizontally**, which the site check
reports as an error.

#### The rule

**Write Thai plainly. Never insert U+2060 or other joiners. If a 360px
screenshot shows a break that reads badly, rephrase the string.**

Rephrasing means changing the copy in the data — `src/i18n/*.json`,
`src/content/`, `src/data/` — never adding invisible characters and never
touching a component. Also never use `white-space: nowrap` (it cannot wrap at
all and will overflow a 360px screen) or `word-break` (it breaks in worse
places).

The styleguide shows one plain Thai sentence in a narrow box, so the browser's
word breaking can be seen rather than taken on trust. `npm run site:check`
screenshots every page at phone width and reports horizontal overflow as an
error.

> ⚠️ Measured in Chromium only, which is what the site check runs. Safari on
> iPhone and Firefox use different line-breaking implementations. If the team
> reports a bad break on a real phone, re-measure there before changing copy.

## Spacing, radius, shadow
- **Spacing:** Tailwind's rem scale. ⚠️ Measured: the root font-size is `--text-body` (18px), so every rem on this site is 18px and the scale renders **12.5% larger than its names suggest** — `w-70` is 315px, not 280px, and `min-h-12` is 54px, not 48px. That is the safe direction for a tap target, but write a width that has to be exact (the LeafFrame sizes) as a px token instead.
- **Section padding:** `py-16` on mobile, `md:py-24`.
- **Container:** `max-w-6xl` with `px-4` (16px gutter) on mobile and `md:px-6`.
- **Radius, three steps only, each with a meaning:**

  | Token | Value | Use |
  |---|---|---|
  | `radius-control` | 10px | Buttons, inputs |
  | `radius-media` | 16px | Images, panels |
  | `leaf` | (shape) | Signature photo mask |
- **Shadow:** none by default. Use one token, `shadow-lift`, only for the sticky header after scroll.

## Signature element: `LeafFrame`
A photo clipped into a **leaf silhouette**: an asymmetric almond shape with a visible midrib line drawn as an SVG stroke in `forest` at 2px.
- It is used **once per page**, in the hero, next to the headline.
- It sits on the yellow field.
- On page load (and only when reduced motion is off), the midrib line draws itself once in about 900ms. That is the site's only automatic motion.
- Without a photo, it renders as a plain `forest` leaf shape with the midrib, so it still looks intentional.

## Hero wireframe (desktop / mobile)
```
DESKTOP ───────────────────────────────────────────────────────────────
 [Enactus CMU]   หน้าแรก  เกี่ยวกับเรา  โครงการ  ผลงาน  ร่วมทีม   [TH|EN] [ติดต่อเรา]
███████████████████████████████ yellow field ██████████████████████████
█                                                                      █
█  ทีมนักศึกษา มหาวิทยาลัยเชียงใหม่              ╭──────────╮         █
█                                               ╱  photo in   ╲        █
█  ใช้ธุรกิจสร้างรายได้ให้ชุมชน                  │  leaf frame  │        █
█  และดูแลป่าไปพร้อมกัน                         ╲   (midrib)  ╱        █
█                                               ╰──────────╯          █
█  lead (2 lines)                                                      █
█  [ ดูโครงการของเรา ]  [ ร่วมทีมกับเรา ]                                █
████████████████████████████████████████████████████████████████████████
 Awards strip (paper): 3 rows, each with a year, award name and a source link

MOBILE (360px) ─────────────
 [Enactus CMU]      [≡ เมนู]
██████ yellow ██████████████
█ eyebrow (team + uni)     █
█ H1 (3–4 lines)           █
█ lead                     █
█ [ ดูโครงการของเรา ] full  █
█ [ ร่วมทีมกับเรา ]  full   █
█   ╭ leaf frame ╮ (smaller) █
████████████████████████████
```

## Component inventory (`src/components/ui/`)
Every component is typed with a `Props` interface, and every variant is listed here. To add a variant, add it here **and** in the component.

| Component | Props / variants | Notes |
|---|---|---|
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'onDark'`, `size: 'md' \| 'lg'`, `href?`, `external?`, `iconStart?`, `iconEnd?`, `fullWidth?`, `type?`, `disabled?` | Renders `<a>` when `href` is set, otherwise `<button>`. `external` adds `target="_blank" rel="noopener"`, an external icon and a screen-reader note "(เปิดหน้าต่างใหม่)". Min height 48px. `disabled` uses the native attribute on a `<button>`; a link cannot be disabled, so it renders without `href` and announces `aria-disabled`, staying focusable so the state is discoverable. Variants: primary = yellow/ink; secondary = forest/paper; ghost = ink text with underline on hover; onDark = yellow on forest. |
| `TextLink` | `href`, `external?` | Inline link in `leaf`, always underlined (`underline-offset-4`) |
| `Container` | `size: 'prose' \| 'default' \| 'wide'`, `as?` | |
| `Section` | `tone: 'paper' \| 'mist' \| 'yellow' \| 'forest'`, `spacing: 'md' \| 'lg'`, `id?`, `labelledBy?` | Sets the background and text colour for each tone, so children never set colours themselves |
| `SectionHeader` | `title`, `lead?`, `level?: 2 \| 3`, `size?`, `align?: 'start' \| 'center'`, `kicker?`, `id?` | No eyebrow by default; an optional `kicker` only when it carries real info. The lead is a size, not a colour: muting it would fail on the forest tone, and Section already owns the text colour. Give `id` the same value as the Section's `labelledBy` to name the landmark |
| `Heading` | `level: 1..4`, `size?: 'h1' \| 'h2' \| 'h3'` | The visual size is separate from the semantic level |
| `Card` | `href?`, `title?` (required together with `href`), `external?`, `titleLevel?: 2 \| 3 \| 4`, `tone?: 'paper' \| 'mist'`; `media` is a named slot | Border `line`, `radius-media`, no shadow. The whole card is clickable via a stretched link, keeping one tab stop. Card renders the title itself because the stretched link needs an accessible name, and giving it one from outside would mean duplicating the title in sr-only text. The focus ring is drawn on the card with `has-focus-visible`, since the focused element is the link inside |
| `Badge` | `tone: 'yellow' \| 'leaf' \| 'neutral'` | For award level and year |
| `Icon` | `name`, `size?`, `label?` | Decorative by default (`aria-hidden`). `label` makes it meaningful |
| `SmartImage` | wraps `astro:assets` `<Picture>`; `alt` **required**, `ratio?`, `priority?` | AVIF/WebP, lazy unless `priority`. With no `src` it renders nothing |
| `LeafFrame` | `image?`, `alt?` (required together with `image`), `size?: 'sm' \| 'md' \| 'lg'` (280 / 360 / 480px) | Signature hero element (see above). The silhouette is an `objectBoundingBox` clipPath, so the photo stays a real `<img>` that `astro:assets` serves as AVIF and WebP. The midrib is 0.6 user units on a 100-wide viewBox: 1.7px on the small leaf, 2.9px on the large one. `non-scaling-stroke` would pin it to 2px but makes the browser read `stroke-dasharray` in screen pixels, which turns the draw-on into a dotted line. On the empty leaf the midrib is yellow, because forest on forest is invisible |
| `SourceLink` | `href`, `label` (e.g. "ข่าว มช. 26 ก.ย. 2568") | Small muted "ที่มา:" plus the link, opening in a new tab |
| `Stat` | `value`, `label`, `source` (**required**) | A number cannot exist without a source; the type enforces it |
| `Timeline` / `TimelineItem` | `date`, `title`, `body?`, `source?` | An ordered list (`<ol>`). Numbering is allowed here because the content is a real sequence |
| `Steps` | `items: {title, body}[]` | Only for "how we work with communities" (a real process) |
| `Accordion` | `items: {q, a}[]` | Native `<details>/<summary>`, no JavaScript |
| `CtaBand` | `title`, `body?`, `actions` | On a forest tone. Used once per page, before the footer |

Layout components (`src/components/layout/`): `Header` (sticky, `shadow-lift` after scroll), `MobileNav` (full-screen sheet, focus trapped, Esc closes it), `LanguageSwitcher` (text "TH / EN" that keeps the same page), `Footer`, `SkipLink`.

## Imagery
- Use real photos only: the team in the field, the community, leaf plates being made. Natural light, no heavy filters.
- Before any photo with people goes on the site, the team confirms it is OK to publish (consent).
- Alt text describes what is happening, e.g. "สมาชิกชุมชนบ้านซางกำลังอัดใบไม้เป็นจาน" ("members of the Ban Sang community pressing leaves into plates").
- Partner organisations appear as **text names** until written logo permission exists.

## Motion
- The only automatic motion is the LeafFrame midrib drawing once on load.
- Every interactive change gets a 150ms colour/underline transition. The mobile menu slides in over 200ms.
- `prefers-reduced-motion: reduce` turns all of these off.

## Accessibility checklist (every component)
- Focus ring: 3px `leaf` outline, 2px offset, visible on every background. On forest, use a `yellow` ring instead.
- Touch target ≥ 48×48px; at least 8px between targets.
- Use `lang="th"` / `lang="en"` on `<html>`, and wrap English phrases inside Thai text in `<span lang="en">`.
- Never convey meaning by colour alone.
