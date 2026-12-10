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
A photo clipped into a **leaf**: a blade, a midrib along its centre line, and a petiole below it.
- It is used **once per page**, in the hero, next to the headline, on the yellow field.
- **The blade is an offset curve.** A centre line runs from base to apex, and each margin is that line displaced sideways by a width that varies along it: `P(t) = C(t) ± w(t) N(t)`, with `w = sqrt(t) · (1 − t) · h(t)`. The `sqrt` is exactly a parabola's vertex, so the base turns smoothly instead of coming to a point; the `(1 − t)` makes each margin meet the axis at a finite angle, which is the sharp tip; `h` places the widest point. It is written out as 14 cubics, each within 0.05 units of the true curve and spaced by error rather than evenly, so they bunch where the blade turns hardest.
  Every join is tangent-continuous **except the apex**, the one deliberate corner, where the margins meet at 32.8°. The margins are not mirror images (33 units wide peaking at 42% of the way up on the lower right, 29 units at 36% on the upper left), which is what keeps it organic.
  ⚠️ Measured, and the reason for the offset construction: **tangent continuity is not enough.** The version before this one was four hand-placed cubics, tangent-continuous at every join, and it still showed two knuckles — the curvature jumped 83% at the right shoulder and 76% at the left, so the margin ran nearly straight and then bent hard into the base curve. Curvature now changes by at most 4.2% at any join but the apex, and by 0.17% at the base vertex. Both margins share the same leading coefficient at the base, which is what makes their curvature match there.
  ⚠️ Measured: a margin that runs from its widest point out to a drawn-out tip **must** carry one inflection — the slope steepens, then flattens into the point. Real leaves do this too, so the thing to control is its depth, not its existence. This outline dips 1.5 units inside its own convex hull. An early draft dipped far deeper and read as a comma rather than a leaf.
- **The petiole** is a `forest` stroke drawn **outside** the silhouette, so it reaches 15 units past the base of the blade. It is the part that makes the mark read as a leaf; without it the silhouette reads as an almond. It leaves the blade along the midrib's own tangent, so stem and midrib are collinear at the join and read as one line.
- **The midrib** is a gentle curve up the blade's centre line, from the stem join to 8% short of the apex, with round caps. It bows a little toward the broader margin, which is where the centre line of an asymmetric blade actually sits.
- **Midrib colour depends on what is behind it.** On the empty leaf it is `yellow`, because `forest` on `forest` is invisible. Over a photo it is `paper` at 70% opacity, so it reads as a highlight along the centre line. ⚠️ An opaque `forest` midrib over a photo reads as a scratch across the image — that was the first version, and the screenshots showed it plainly.
- On page load (and only when reduced motion is off), the stem draws itself in 150ms and the midrib follows it for 750ms, so the line grows from the tip of the stem to the apex. That is the site's only automatic motion. With reduced motion on, both are simply finished.
- Without a photo, it renders as a plain `forest` blade with the yellow midrib and the stem, so an empty hero still looks intentional.
- The outline, the midrib and the stem are literal path strings in `LeafFrame.shape.ts`. `tests/unit/leafframe.test.ts` reads those strings back and checks the facts above — one corner only, the apex angle, the curvature limit at every other join, the asymmetry, the stem's reach and the collinear join — so a careless edit to a control point fails the suite.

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

## Columns and breakpoints

**Multi-column layouts start at `lg` (1024px); `md` may use at most 2 columns.**
Below that, one column.

The site is read at 360px first and its type is large — 18px body, and a Thai
line that cannot be hyphenated — so a column at 768px is narrower than it
looks. Three columns there gave the home page a hero with 44% of the width for
its text, a three-up awards strip, three audience cards whose buttons wrapped,
and a footer tagline on five lines. Everything multi-column now waits for `lg`:
the hero and the featured project split there, the awards strip and the photo
grid go three-up there. Two columns at `md` are allowed where the content is
short and the step genuinely helps — the footer's three blocks, a list of
project cards — and they become three at `lg`.

Three of a kind is the exception: the three audience paths (communities,
students, supporters) are equals, and two columns put one of them alone on a
second row, which reads as an afterthought. They stay one column until all
three fit on one.

Two rules follow from it, and the width sweep in the site check enforces both
on the home page at 320, 768, 820 and 1024px, in Thai and English:

- **No button may wrap.** A two-line button reads as two targets, and it is
  the first sign a column is too narrow for what it holds.
- **Nothing may scroll sideways**, at any of those widths.

A split that only just fits is not enough: at exactly `lg` the hero's leaf
steps down to `leaf-md` and only grows to `leaf-lg` at `xl`, because the large
leaf left the two hero buttons too little room and they wrapped.

## Component inventory (`src/components/ui/`)
Every component is typed with a `Props` interface, and every variant is listed here. To add a variant, add it here **and** in the component.

| Component | Props / variants | Notes |
|---|---|---|
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'onDark'`, `size: 'md' \| 'lg'`, `href?`, `external?`, `iconStart?`, `iconEnd?`, `fullWidth?`, `type?`, `disabled?` | Renders `<a>` when `href` is set, otherwise `<button>`. `external` adds `target="_blank" rel="noopener"`, an external icon and a screen-reader note "(เปิดหน้าต่างใหม่)". Min height 48px. `disabled` uses the native attribute on a `<button>`; a link cannot be disabled, so it renders without `href` and announces `aria-disabled`, staying focusable so the state is discoverable. Variants: primary = yellow/ink; secondary = forest/paper; ghost = ink text with underline on hover; onDark = yellow on forest. |
| `TextLink` | `href`, `external?` | Inline link in `leaf`, always underlined (`underline-offset-4`) |
| `Container` | `size: 'prose' \| 'default' \| 'wide'`, `as?` | |
| `SideHeading` | `class?` | The two columns behind `Section layout="side-heading"`: the `heading` slot a third wide, the content two thirds, from `lg` up. Use it directly only for a band that holds several such rows in one tone — the project page's story band, where `class` carries each row's `border-t border-line` and its spacing. It brings no `Container`, so it needs one around it. **It owns the gap under a stacked heading** — `mt-6` (27px) below `lg`, none at `lg` where the columns are side by side — so every page that uses the layout has the same one and a caller's first element must not add a top margin. A row with an empty `heading` slot gets no gap: it is one block |
| `Section` | `tone: 'paper' \| 'mist' \| 'yellow-soft' \| 'yellow' \| 'forest'`, `spacing: 'md' \| 'lg'`, `layout: 'stacked' \| 'side-heading'`, `id?`, `labelledBy?` | Sets the background and text colour for each tone, so children never set colours themselves. `side-heading` puts the heading (the `heading` slot) in a left column a third wide and the content in the other two thirds from `lg` up, and stacks below that; it brings its own `Container` and renders one `SideHeading` |
| `SectionHeader` | `title`, `lead?`, `level?: 1 \| 2 \| 3`, `size?`, `align?: 'start' \| 'center'`, `kicker?`, `balanceLead?`, `id?` | No eyebrow by default; an optional `kicker` only when it carries real info. `level: 1` is for the hero, which is the one h1 on a page. The lead is a size, not a colour: muting it would fail on the forest tone, and Section already owns the text colour. Give `id` the same value as the Section's `labelledBy` to name the landmark. `balanceLead` evens the lead's line lengths, which is for two or three lines and keeps a Thai compound word off a line break |
| `Heading` | `level: 1..4`, `size?: 'h1' \| 'h2' \| 'h3' \| 'lead'` | The visual size is separate from the semantic level. `lead` is the step below `h3`, for a heading that is there to give the page an outline rather than to be read as a title — the partner names on the contact page are `h3` for structure and a link in a list on the page |
| `Card` | `href?`, `title?` (required together with `href`), `external?`, `titleLevel?: 2 \| 3 \| 4`, `tone?: 'paper' \| 'mist'`, `size?: 'default' \| 'feature'`; `media` is a named slot | Border `line`, `radius-media`, no shadow. The whole card is clickable via a stretched link, keeping one tab stop. Card renders the title itself because the stretched link needs an accessible name, and giving it one from outside would mean duplicating the title in sr-only text. The focus ring is drawn on the card with `has-focus-visible`, since the focused element is the link inside. `size="feature"` is the one-card-on-the-page layout: from `md` up the media takes half the card and the text sits beside it, so a list with a single entry still fills the measure |
| `Badge` | `tone: 'yellow' \| 'leaf' \| 'neutral'` | For award level and year |
| `Icon` | `name`, `size?`, `label?` | Decorative by default (`aria-hidden`). `label` makes it meaningful |
| `SmartImage` | wraps `astro:assets` `<Picture>`; `alt` **required**, `ratio?`, `priority?` | AVIF/WebP, lazy unless `priority`. With no `src` it renders nothing |
| `LeafFrame` | `image?`, `alt?` (required together with `image`), `size?: 'sm' \| 'md' \| 'lg' \| 'fit'` (280 / 360 / 480px, or fill the box it is given), `surface?: 'light' \| 'dark'` | Signature hero element (see above). `surface="dark"` inverts the empty leaf for a dark band — a yellow-soft blade and stem with a forest midrib, both 11.13:1 — because the default forest blade vanishes on forest; the featured project's placeholder panel is the case. `size="fit"` drops the intrinsic width so the leaf letterboxes into a panel that has already chosen its own shape. With no photo the blade is an SVG `<path fill>`; with a photo the silhouette is a CSS mask carrying the same path, so the photo stays a real `<img>` that `astro:assets` serves as AVIF and WebP at several widths. Both are shapes the browser anti-aliases, and the mask keeps the alt text on an element screen readers already understand. An SVG `<image>` would work too, but SVG has no `srcset`. The midrib and the stem are stroked paths in the same SVG, above the blade; nothing is clipped to the silhouette, which is how the stem reaches past it. Their widths are in grid units so they scale with the leaf: the midrib at 0.9 is 3.2px on the 360px leaf, and the stem at 1.3 is thicker because a petiole that matches the midrib exactly looks like a slip of the pen. `non-scaling-stroke` would pin them to exact pixels but makes the browser read `stroke-dasharray` in screen pixels, which turns the draw-on into a dotted line |
| `SourceList` | `sources: { href, label }[]` | Small muted "ที่มา:" once, then every page behind one claim on a single line, separated by commas, each opening in a new tab. Renders nothing with no sources. An award cited by two news pages is still one award, so it gets one labelled line and not two |
| `SourceLink` | `href`, `label` (e.g. "ข่าว มช. 26 ก.ย. 2568") | `SourceList` with a single source, for the common case. The markup lives in `SourceList` only |
| `Stat` | `value`, `label`, `source` (**required**) | A number cannot exist without a source; the type enforces it |
| `Timeline` / `TimelineItem` | `date`, `title`, `body?`, `source?` | An ordered list (`<ol>`). Numbering is allowed here because the content is a real sequence |
| `Steps` | `items: {title, body}[]` | Only for "how we work with communities" (a real process) |
| `Accordion` | `items: {q, a}[]` | Native `<details>/<summary>`, no JavaScript |
| `CtaBand` | `title`, `body?`, `actions`, `tone?: 'forest' \| 'yellow-soft'` | Used once per page, before the footer. **The tone chooses the button variants and the caller cannot**: an action carries no variant, the first one is the main action and the rest follow it. forest gives primary then onDark; yellow-soft gives secondary then ghost, because a yellow fill all but vanishes on a pale yellow band. Use yellow-soft whenever the band sits directly above the footer, which is forest itself — two forest bands in a row merge into one block with no edge, where pale against the footer is 11.13:1 |

Layout components (`src/components/layout/`): `Header` (sticky, `shadow-lift` after scroll), `MobileNav` (full-screen sheet, focus trapped, Esc closes it), `LanguageSwitcher` (text "TH / EN" that keeps the same page), `Footer`, `SkipLink`.

The header swaps the menu for the full nav row at **`lg` (1024px)**, not at `md`. The row is the wordmark, five links, the language switch and the contact button, and in English it needs about 820px, so between 768 and 820 it overflowed the page sideways. Three places share that breakpoint and must stay together: `Header`'s nav and its `noscript` list, `MobileNav`'s wrapper, and the `matchMedia('(min-width: 64rem)')` that closes the sheet when the window grows. The site check measures overflow at 768px on every page (its `tablet` project) and sweeps 320/768/820/1024 on the home page, which is the width band this was missed in.

## Imagery
- Use real photos only: the team in the field, the community, leaf plates being made. Natural light, no heavy filters.
- Before any photo with people goes on the site, the team confirms it is OK to publish (consent).
- Alt text describes what is happening, e.g. "สมาชิกชุมชนบ้านซางกำลังอัดใบไม้เป็นจาน" ("members of the Ban Sang community pressing leaves into plates").
- Partner organisations appear as **text names** until written logo permission exists.

## Motion
- The only automatic motion is the LeafFrame stem and midrib drawing once on load, as one line, in 900ms.
- Every interactive change gets a 150ms colour/underline transition. The mobile menu slides in over 200ms.
- `prefers-reduced-motion: reduce` turns all of these off.

## Accessibility checklist (every component)
- Focus ring: 3px `leaf` outline, 2px offset, visible on every background. On forest, use a `yellow` ring instead.
- Touch target ≥ 48×48px; at least 8px between targets.
- Use `lang="th"` / `lang="en"` on `<html>`, and wrap English phrases inside Thai text in `<span lang="en">`.
- Never convey meaning by colour alone.
