/**
 * The headings the project detail page puts over each block.
 *
 * Same reasoning as src/data/about.ts: these are the page's own words, not a
 * fact about a project, so they live in data rather than in a component
 * (CLAUDE.md golden rule 2) and they are the same whichever project is being
 * read. The facts themselves are in the content collection.
 *
 * ⚠️ docs/CONTENT.md names these blocks in English only — the task prompt
 * calls them Problem, Approach, Community, Results, Recognition and Photos —
 * so the Thai headings below are written here and need confirming
 * (docs/CONTENT_GAPS.md item 17). They name a block; they make no claim.
 *
 * "รางวัลและเวที" for Recognition is taken from the achievements page's
 * approved lead in CONTENT.md ("รางวัลและเวทีที่ทีมได้รับเลือก"). It is
 * deliberately not "รางวัลที่ชนะ": one of the three entries is reaching a
 * stage, not winning it.
 */
import type { Bilingual } from './site';

export interface ProjectBlocks {
  problem: Bilingual;
  approach: Bilingual;
  community: Bilingual;
  results: Bilingual;
  recognition: Bilingual;
  photos: Bilingual;
}

export const projectBlocks: ProjectBlocks = {
  problem: { th: 'ปัญหา', en: 'The problem' },
  approach: { th: 'วิธีการของเรา', en: 'Our approach' },
  community: { th: 'ชุมชนที่ร่วมงาน', en: 'The community' },
  results: { th: 'ผลลัพธ์', en: 'Results' },
  recognition: { th: 'รางวัลและเวที', en: 'Recognition' },
  photos: { th: 'ภาพจากโครงการ', en: 'Photos' },
};
