import type { Award } from './content';

export interface AwardYear {
  /** The year as this language counts it: 2568 in Thai, 2025 in English. */
  year: string;
  awards: Award[];
}

/**
 * The awards in year groups, newest year first.
 *
 * `getAwards()` already returns them newest first, so the groups come out in
 * that order by walking the list once and starting a group whenever the year
 * changes. Sorting again here would be a second opinion about what "newest"
 * means, and the two could disagree: `year` is the Buddhist year on a Thai
 * page, so it cannot be compared with the Common Era one.
 */
export function groupAwardsByYear(awards: Award[]): AwardYear[] {
  const groups: AwardYear[] = [];

  for (const award of awards) {
    const last = groups.at(-1);
    if (last?.year === award.year) {
      last.awards.push(award);
    } else {
      groups.push({ year: award.year, awards: [award] });
    }
  }

  return groups;
}
