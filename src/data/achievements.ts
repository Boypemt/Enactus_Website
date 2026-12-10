/**
 * The achievements page's own copy.
 *
 * The awards themselves are the `awards` collection — this file holds only
 * what the page says around them, which is one line: docs/CONTENT.md →
 * Achievements ends with a note that the CMU President and executives
 * congratulated the team, "small text, not an award".
 *
 * That distinction is the whole point of keeping it here rather than adding a
 * fourth entry to the collection: congratulations are not a prize, and an
 * award entry would put it in the strip on the home page and in the badges on
 * the project card as though the team had won something (CLAUDE.md golden
 * rule 1). It carries its source like every other claim (golden rule 8).
 */
import type { Bilingual } from './site';

export interface AchievementsNote {
  text: Bilingual;
  /** Ids in src/content/sources.json. */
  sourceIds: string[];
}

export interface AchievementsCopy {
  note: AchievementsNote;
}

export const achievements: AchievementsCopy = {
  note: {
    text: {
      th: '10 ก.ย. 2568 อธิการบดีและผู้บริหาร มช. แสดงความยินดีกับทีม',
      en: 'On 10 Sep 2025, the CMU President and executives congratulated the team',
    },
    sourceIds: ['S6'],
  },
};
