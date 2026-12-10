/**
 * The achievements page: the long form of an award row, and the list that
 * groups the awards by year.
 *
 * Both are renderers — they are handed localised awards — so the things worth
 * pinning are the ones a build cannot catch: that the page states an award
 * the way the collection does, that it says nothing about a result nobody
 * published, and that the note under the list is not quietly an award.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import AchievementsList from '../../src/components/sections/AchievementsList.astro';
import AwardRow from '../../src/components/sections/AwardRow.astro';
import { achievements } from '../../src/data/achievements';
import { formatDate, type Locale } from '../../src/i18n/utils';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import { badgeTones } from '../../src/components/ui/Badge.variants';
import { groupAwardsByYear } from '../../src/lib/awards';
import { localiseAwards, sourceIndex, type Award } from '../../src/lib/content';
import { awardEntries, sourceEntries } from './content-fixtures';
import { STACKED_GAP, sideHeadingRows, TOP_MARGIN } from './side-heading-rows';

const container = await AstroContainer.create();

const url = (locale: Locale): string =>
  locale === 'th'
    ? 'https://example.com/achievements'
    : 'https://example.com/en/achievements';

const render = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  locale: Locale,
  props: Record<string, unknown>,
): Promise<string> =>
  container.renderToString(Component, { props, request: new Request(url(locale)) });

const awards = (locale: Locale): Award[] =>
  localiseAwards(awardEntries(), sourceIndex(sourceEntries(), locale), locale);

const worldCup = (locale: Locale): Award => {
  const award = awards(locale).find((candidate) => candidate.id === 'worldcup-2025');
  if (!award) throw new Error('no worldcup-2025 award');
  return award;
};

const platinum = (locale: Locale): Award => {
  const award = awards(locale).find((candidate) => candidate.id === 'expo-2025-platinum');
  if (!award) throw new Error('no expo-2025-platinum award');
  return award;
};

describe('groupAwardsByYear', () => {
  it('keeps the order it is given and groups the years in it', () => {
    const list = awards('th');
    const groups = groupAwardsByYear(list);

    // Every award, once, in the order it arrived.
    expect(groups.flatMap((group) => group.awards)).toEqual(list);
    // One group per year, in the order the years first appear.
    expect(groups.map((group) => group.year)).toEqual([
      ...new Set(list.map((award) => award.year)),
    ]);
  });

  it('starts a new group only when the year changes', () => {
    const [template] = awards('en');
    if (!template) throw new Error('no awards');
    const inYear = (id: string, year: string): Award => ({ ...template, id, year });

    const groups = groupAwardsByYear([
      inYear('newest', '2025'),
      inYear('older', '2024'),
      inYear('older-still', '2024'),
    ]);

    expect(groups.map((group) => group.year)).toEqual(['2025', '2024']);
    expect(groups[1]?.awards).toHaveLength(2);
  });

  it('has nothing to group when there are no awards', () => {
    expect(groupAwardsByYear([])).toEqual([]);
  });
});

describe('AwardRow in its detail form', () => {
  it('states the award the way the entry does, with the place and the grant', async () => {
    const award = platinum('th');
    const html = await render(AwardRow, 'th', { award, detail: true });

    expect(html).toContain(award.result);
    expect(html).toContain(award.event);
    expect(html).toContain(award.place);
    expect(award.grant).toBeDefined();
    expect(html).toContain(award.grant);
  });

  /** The page groups by year, so a year badge would repeat its own heading. */
  it('gives the date instead of the year badge', async () => {
    const award = platinum('th');
    const html = await render(AwardRow, 'th', { award, detail: true });

    expect(award.eventDates).toBe('6–7 มิ.ย. 2568');
    expect(html).toContain(award.eventDates);
    // The badge the short form puts the year in, by the classes it carries.
    expect(html).not.toContain(badgeTones('neutral'));
  });

  it('falls back to the entry’s own date, in the reader’s era', async () => {
    const award = { ...platinum('th'), eventDates: undefined };

    const thai = await render(AwardRow, 'th', { award, detail: true });
    expect(thai).toContain(formatDate(award.date, 'th'));
    expect(thai).toContain('7 มิ.ย. 2568');

    const english = await render(AwardRow, 'en', {
      award: { ...platinum('en'), eventDates: undefined },
      detail: true,
    });
    expect(english).toContain('7 Jun 2025');
  });

  /**
   * CONTENT.md: "Result of the World Cup round: ⚠️ TEAM (not public). Do not
   * imply that the team won." The entry has no outcomeNote, so the row says
   * what the team did and nothing about how the round ended.
   */
  it('says nothing about a result nobody published', async () => {
    const award = worldCup('th');
    expect(award.outcomeNote).toBeUndefined();

    const html = await render(AwardRow, 'th', { award, detail: true });

    expect(html).toContain('ตัวแทนประเทศไทย ในรอบ Early Stage Pitches');
    expect(html).not.toContain('ชนะ');
    expect(html).not.toContain('undefined');
  });

  it('shows an outcome note once the team gives one', async () => {
    const award = { ...worldCup('th'), outcomeNote: 'ไม่ได้ประกาศผลรอบนี้ต่อสาธารณะ' };
    const html = await render(AwardRow, 'th', { award, detail: true });

    expect(html).toContain('ไม่ได้ประกาศผลรอบนี้ต่อสาธารณะ');
  });

  it('links the project it was given for, when the page resolves one', async () => {
    const award = platinum('th');
    const project = { title: 'CMU WhyWaste', href: '/projects/whywaste' };

    const linked = await render(AwardRow, 'th', { award, detail: true, project });
    expect(linked).toContain(th['award.project']);
    expect(linked).toContain('href="/projects/whywaste"');
    expect(linked).toContain('CMU WhyWaste');

    const bare = await render(AwardRow, 'th', { award, detail: true });
    expect(bare).not.toContain(th['award.project']);
  });

  it('keeps the short form for the strip and the project page', async () => {
    const award = platinum('th');
    const short = await render(AwardRow, 'th', { award });

    expect(short).toContain(badgeTones('neutral'));
    expect(short).toContain(award.year);
    expect(short).not.toContain(award.grant);
    expect(short).not.toContain(award.place);
  });

  it('uses the English label under /en/', async () => {
    const html = await render(AwardRow, 'en', {
      award: platinum('en'),
      detail: true,
      project: { title: 'CMU WhyWaste', href: '/en/projects/whywaste' },
    });

    expect(html).toContain(en['award.project']);
    expect(html).not.toContain(th['award.project']);
  });
});

describe('AchievementsList', () => {
  const groups = (locale: Locale) => groupAwardsByYear(awards(locale));

  it('heads each year once and lists every award under it', async () => {
    const list = groups('th');
    const html = await render(AchievementsList, 'th', { groups: list });

    for (const group of list) {
      expect(html.split(`>${group.year}<`).length - 1, group.year).toBe(1);
      for (const award of group.awards) expect(html, award.id).toContain(award.result);
    }

    // One row per award, and no row that is not one.
    const total = list.reduce((sum, group) => sum + group.awards.length, 0);
    expect(html.split('<li').length - 1).toBe(total);
  });

  it('lists a day’s awards in the order the entries ask for', async () => {
    const html = await render(AchievementsList, 'th', { groups: groups('th') });
    const list = awards('th');

    const at = (id: string): number => {
      const award = list.find((candidate) => candidate.id === id);
      if (!award) throw new Error(`no ${id} award`);
      return html.indexOf(award.result);
    };

    expect(at('worldcup-2025')).toBeLessThan(at('expo-2025-platinum'));
    expect(at('expo-2025-platinum')).toBeLessThan(at('expo-2025-north'));
  });

  it('puts the year beside its awards from lg up', async () => {
    const html = await render(AchievementsList, 'th', { groups: groups('th') });

    expect(html).toContain('lg:grid-cols-3');
    expect(html).toContain('lg:col-span-2');
  });

  /**
   * The gap between the year and the first award, stacked, is SideHeading's
   * own — the same figure the about page and the project page get — and the
   * list adds nothing of its own on top of it. Side by side there is no gap:
   * one above the awards would push the column off their top line.
   */
  it('takes the gap under the year from the layout, and adds none', async () => {
    // One year, so the rows below are the year's and the note's whatever
    // the collection grows to hold.
    const [award] = awards('th');
    if (!award) throw new Error('no awards');
    const html = await render(AchievementsList, 'th', {
      groups: [{ year: award.year, awards: [award] }],
      note: { text: achievements.note.text.th, sources: [] },
    });
    const [year, note] = sideHeadingRows(html);

    expect(year?.content).toContain(STACKED_GAP);
    expect(year?.firstTag).not.toMatch(TOP_MARGIN);
    expect(html).not.toContain('mb-6');

    // The note is a content column on its own: no heading, so no gap.
    expect(note?.heading).toBe('');
    expect(note?.content).toBe('lg:col-span-2');
  });

  /** Golden rule 8: every award on the site links to the page that says so. */
  it('links every source of every award', async () => {
    const list = awards('th');
    const html = await render(AchievementsList, 'th', { groups: groups('th') });

    for (const award of list) {
      for (const source of award.sources) {
        expect(html).toContain(`href="${source.url}"`);
      }
    }
    expect(html).toContain(th['source.label']);
  });

  it('links an award to its project when the page gives it one', async () => {
    const projects = new Map([
      ['whywaste', { title: 'CMU WhyWaste', href: '/projects/whywaste' }],
    ]);
    const html = await render(AchievementsList, 'th', { groups: groups('th'), projects });

    expect(html).toContain('href="/projects/whywaste"');
  });

  it('shows the note under the list, with its source', async () => {
    const note = {
      text: achievements.note.text.th,
      sources: [{ href: 'https://www.cmu.ac.th/', label: 'มหาวิทยาลัยเชียงใหม่' }],
    };
    const html = await render(AchievementsList, 'th', { groups: groups('th'), note });

    expect(html).toContain(achievements.note.text.th);
    expect(html).toContain('https://www.cmu.ac.th/');

    // Under the awards, and not inside the list of them.
    const lastAward = html.lastIndexOf('</ul>');
    expect(html.indexOf(achievements.note.text.th)).toBeGreaterThan(lastAward);
  });

  it('renders nothing at all when there are no awards', async () => {
    const html = await render(AchievementsList, 'th', { groups: [] });

    expect(html.trim()).toBe('');
    expect(html.toLowerCase()).not.toContain('coming soon');
  });
});
