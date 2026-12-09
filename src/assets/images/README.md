# Photos

Real photos only, and never a placeholder: a block with no photo renders
without one (CLAUDE.md golden rule 1).

| File                                     | Where it shows                      | Needs                                                                   |
| ---------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------- |
| `hero.jpg` (or `.png`, `.webp`, `.avif`) | the home page hero, inside the leaf | alt text in `src/data/home.ts` → `hero.imageAlt`, in **both** languages |

Before a photo with people in it goes on the site, the team confirms that
everyone shown agrees to be published (docs/DESIGN_SYSTEM.md → Imagery).

The hero is found by a glob, not an import, so dropping the file in is the
only step: see `src/components/sections/Hero.astro`. Without the alt text the
photo stays hidden, because an image with no alt text in the page's language
is not shown at all.
