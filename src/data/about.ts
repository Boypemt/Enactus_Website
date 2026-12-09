/**
 * The about page's own copy, in both languages.
 *
 * Same reasoning as src/data/home.ts: these strings are a structure, not a
 * flat list of labels, so `Bilingual` keeps each pair together and a value
 * cannot exist in one language only.
 *
 * Every sentence below is from docs/CONTENT.md → About. Nothing here is
 * written for the site (CLAUDE.md golden rule 1), with one exception, marked
 * ⚠️ on each block: CONTENT.md names the four blocks in English only, so the
 * Thai headings are plain renderings of those names and need confirming
 * (docs/CONTENT_GAPS.md item 16). They name a block; they make no claim.
 */
import type { Bilingual } from './site';

export interface AboutBlock {
  title: Bilingual;
  body: Bilingual;
  /** Ids in src/content/sources.json, in the order they should be shown. */
  sourceIds: string[];
}

export interface AboutCopy {
  ourTeam: AboutBlock;
}

export const about: AboutCopy = {
  ourTeam: {
    /** ⚠️ Thai heading written here; CONTENT.md says "Our team". */
    title: { th: 'ทีมของเรา', en: 'Our team' },
    body: {
      th: 'ทีมได้รับการสนับสนุนจากกองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ สมาชิกมาจากหลายคณะ เช่น คณะบริหารธุรกิจ และมีอาจารย์ที่ปรึกษาจากคณะวิทยาศาสตร์ กองพัฒนานักศึกษา และคณะสถาปัตยกรรมศาสตร์',
      en: 'The team is supported by the CMU Student Development Division. Members come from several faculties, including Business Administration, with advisors from the Faculty of Science, the Student Development Division and the Faculty of Architecture.',
    },
    sourceIds: ['S5'],
  },
};
