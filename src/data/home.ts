/**
 * The home page's own copy, in both languages.
 *
 * Why it lives here and not in `src/i18n/th.json`: these strings are a
 * structure, not a flat list of labels. A row of the "who we work with" block
 * is a title, a sentence, a button label, an icon and a path that belong
 * together, and splitting them into five dotted keys per row would let one of
 * them go missing without anything noticing. `Bilingual` makes the pair the
 * unit instead, so a value cannot exist in one language only — which is what
 * the flat files are there to guarantee. `src/data/routes.ts` already stores
 * each page's h1 and lead the same way.
 *
 * Every string below is from docs/CONTENT.md → Home. Nothing here is written
 * for the site; a block whose copy the team has not approved is not in this
 * file (CLAUDE.md golden rule 1).
 */
import type { Bilingual } from './site';

/** A button, with the Thai-canonical path it goes to. */
export interface HomeAction {
  label: Bilingual;
  /** `localizePath` turns it into the English path on the English page. */
  path: string;
}

export interface HeroCopy {
  /** The line above the h1: it says who the team is, so it carries real information. */
  kicker: Bilingual;
  actions: { primary: HomeAction; secondary: HomeAction };
  /**
   * Alt text for the hero photo, in the language of the page.
   *
   * Empty on purpose: there is no photo yet (docs/CONTENT_GAPS.md item 3), and
   * CONTENT.md gives only an example of what its alt text might say. The hero
   * shows the empty leaf until the team sends a photo *and* the sentence that
   * describes it — an image with no alt text in the page's language is not
   * shown at all (CLAUDE.md golden rule 6).
   */
  imageAlt: Bilingual;
}

export interface HomeCopy {
  hero: HeroCopy;
}

/**
 * The h1 and the lead are not here: they are the `/` row of
 * src/data/routes.ts, which is also what the <title> and the meta description
 * read. One sentence, one place.
 */
export const home: HomeCopy = {
  hero: {
    kicker: {
      th: 'ทีม Enactus มหาวิทยาลัยเชียงใหม่',
      en: 'Enactus team at Chiang Mai University',
    },
    actions: {
      primary: {
        label: { th: 'ดูโครงการของเรา', en: 'See our projects' },
        path: '/projects',
      },
      secondary: {
        label: { th: 'ร่วมทีมกับเรา', en: 'Join the team' },
        path: '/join',
      },
    },
    imageAlt: { th: '', en: '' },
  },
};
