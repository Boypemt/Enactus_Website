import { describe, expect, it } from 'vitest';

import {
  localiseAward,
  localiseAwards,
  localiseProject,
  localiseSource,
  localiseTimeline,
  projectPath,
  sourceCitations,
  sourceIndex,
  sourceLabel,
  type Award,
  type AwardEntry,
  type Citation,
  type ProjectEntry,
  type Source,
  type SourceEntry,
} from '../../src/lib/content';
import { locales, type Locale } from '../../src/i18n/utils';
import {
  awardEntries,
  awardFiles,
  projectEntries,
  sourceEntries,
  timelineEntries,
} from './content-fixtures';

const sources = sourceEntries();
const awards = awardEntries();
const projects = projectEntries();
const timeline = timelineEntries();

const indexFor = (locale: Locale): Map<string, Source> => sourceIndex(sources, locale);

const awardMap = (locale: Locale): Map<string, Award> =>
  new Map(
    localiseAwards(awards, indexFor(locale), locale).map((award) => [award.id, award]),
  );

describe('sources', () => {
  it('gives every source an id of its own', () => {
    const ids = sources.map((entry) => entry.id);

    // The id is what an award, a project and src/data/site.ts cite, so one
    // that repeats would send a citation to the wrong page.
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.trim()).not.toBe('');
  });

  it('serves every source over https', () => {
    for (const entry of sources) {
      expect(entry.data.url, entry.id).toMatch(/^https:\/\//);
      expect(() => new URL(entry.data.url), entry.id).not.toThrow();
    }
  });

  it('localises title and publisher, and leaves the URL alone', () => {
    const s5 = sources.find((entry) => entry.id === 'S5');
    if (!s5) throw new Error('S5 is missing');

    const thai = localiseSource(s5, 'th');
    const english = localiseSource(s5, 'en');

    expect(thai.title).toBe(s5.data.title.th);
    expect(english.title).toBe(s5.data.title.en);
    expect(thai.publisher).not.toBe(english.publisher);
    expect(thai.url).toBe(english.url);
    expect(typeof thai.title).toBe('string');
  });

  it('dates a source in the reader’s own era, and omits a date it does not have', () => {
    const dated = sources.find((entry) => entry.data.date !== undefined);
    const undated = sources.find((entry) => entry.data.date === undefined);
    if (!dated || !undated)
      throw new Error('expected both a dated and an undated source');

    // พ.ศ. = ค.ศ. + 543, counted from the date the entry itself carries.
    const year = Number((dated.data.date ?? '').slice(0, 4));
    expect(localiseSource(dated, 'th').date).toContain(String(year + 543));
    expect(localiseSource(dated, 'en').date).toContain(String(year));
    // Absent, not an empty string: a component skips it rather than
    // rendering a stray separator.
    expect(localiseSource(undated, 'th').date).toBeUndefined();
    expect('date' in localiseSource(undated, 'th')).toBe(false);
  });
});

describe('awards', () => {
  it('localises every award in the collection, however many there are', () => {
    expect(awards.length).toBeGreaterThan(0);
    expect(localiseAwards(awards, indexFor('th'), 'th')).toHaveLength(awards.length);
  });

  it('gives every award at least one source', () => {
    for (const entry of awards) {
      expect(entry.data.sources.length, entry.id).toBeGreaterThan(0);
    }
  });

  it('cites only sources that exist', () => {
    const known = new Set(sources.map((entry) => entry.id));
    for (const entry of awards) {
      for (const ref of entry.data.sources) {
        expect(known, `${entry.id} → ${ref.id}`).toContain(ref.id);
      }
    }
  });

  it('keeps each file’s id the same as its filename', () => {
    const names = awardFiles().map((name) => name.replace(/\.json$/, ''));
    expect(awards.map((entry) => entry.data.id).sort()).toEqual(names.sort());
  });

  it('claims a win only where the outcome has been verified', () => {
    for (const entry of awards) {
      // `verifiedOutcome` is the switch src/content.config.ts checks: with
      // it false the schema refuses the win words outright. This is the same
      // rule read off the data, so a build is not the only thing that
      // catches "won" arriving in an entry nobody has verified.
      if (entry.data.verifiedOutcome) continue;
      for (const locale of locales) {
        // The short label is the same claim with fewer words, and shortening
        // is exactly where "represented Thailand" would become "won".
        for (const field of ['result', 'shortLabel'] as const) {
          const text = entry.data[field]?.[locale];
          if (text === undefined) continue;
          expect(text, `${entry.id} ${field} ${locale}`).not.toMatch(
            /ชนะ|คว้าแชมป์|won|winner|champion/i,
          );
        }
      }
    }
  });

  /**
   * Every award shown as a badge needs one, or the badge falls back to a
   * sentence. They are optional in the schema so a new award is not blocked
   * on writing one, so this is a check on the data rather than on the type.
   */
  it('gives every award a short label in both languages', () => {
    for (const entry of awards) {
      for (const locale of locales) {
        const label = entry.data.shortLabel?.[locale];
        expect(label, `${entry.id} ${locale}`).toBeTruthy();
        expect(
          (label ?? '').length,
          `${entry.id} ${locale} is as long as the full result`,
        ).toBeLessThan(entry.data.result[locale].length + 1);
      }
    }
  });

  it('says nothing about the World Cup round result, because nobody has told us', () => {
    const worldCup = awards.find((entry) => entry.id === 'worldcup-2025');
    if (!worldCup) throw new Error('worldcup-2025 is missing');

    // Absent, not a line explaining the absence: a public "result not
    // disclosed" is itself an unverified claim, and reads as hiding a bad
    // result. CONTENT_GAPS.md item 9 is where this waits.
    expect(worldCup.data.outcomeNote).toBeUndefined();
    expect(worldCup.data.result.th).not.toMatch(/ผล|เปิดเผย/);
    expect(worldCup.data.result.en).not.toMatch(/result|disclos/i);
  });

  it('leaves an outcome note out entirely rather than empty', () => {
    // Absent, not a line explaining the absence. The localiser keeps the
    // key off the object, so a component has nothing to render by accident.
    for (const award of localiseAwards(awards, indexFor('th'), 'th')) {
      const entry = awards.find((candidate) => candidate.id === award.id);
      expect('outcomeNote' in award, award.id).toBe(
        entry?.data.outcomeNote !== undefined,
      );
    }
  });

  it('describes the Platinum award as the size of the field, not a ranking', () => {
    const platinum = awards.find((entry) => entry.id === 'expo-2025-platinum');
    if (!platinum) throw new Error('expo-2025-platinum is missing');

    // "จาก 21 สถาบัน" could be read as "chosen ahead of 21 institutions".
    // What the source supports is that 21 institutions took part.
    expect(platinum.data.result.th).toContain('ในงานที่มี 21 สถาบันเข้าร่วม');
    expect(platinum.data.result.en).toContain(
      'at an event with 21 participating institutions',
    );
    expect(platinum.data.result.th).not.toContain('จาก 21 สถาบัน');
  });

  it('returns plain localised strings with the sources resolved', () => {
    const [first] = localiseAwards(awards, indexFor('th'), 'th');
    if (!first) throw new Error('no awards');

    expect(typeof first.event).toBe('string');
    expect(typeof first.result).toBe('string');
    expect(first.sources[0]?.url).toMatch(/^https:\/\//);
    expect(first.sources[0]?.title).toBe(
      sources.find((entry) => entry.id === first.sources[0]?.id)?.data.title.th,
    );
  });

  it('counts the year in the era of the language asked for', () => {
    const thai = localiseAwards(awards, indexFor('th'), 'th');
    const english = localiseAwards(awards, indexFor('en'), 'en');

    expect(thai).toHaveLength(english.length);
    for (const [index, award] of english.entries()) {
      // The year is the entry's own date, and พ.ศ. = ค.ศ. + 543.
      expect(award.year, award.id).toBe(String(award.date.getFullYear()));
      expect(Number(thai[index]?.year), award.id).toBe(Number(award.year) + 543);
    }
  });

  it('sorts newest first', () => {
    const sorted = localiseAwards(awards, indexFor('en'), 'en');
    expect(sorted).toHaveLength(awards.length);
    for (let i = 1; i < sorted.length; i += 1) {
      const previous = sorted[i - 1];
      const current = sorted[i];
      if (!previous || !current) throw new Error('missing award');
      expect(previous.date.getTime()).toBeGreaterThanOrEqual(current.date.getTime());
    }
  });

  /**
   * One ceremony, one date: without a tie-breaker the two Exposition awards
   * fell in whatever order the loader read them, and the Platinum award — the
   * headline one, the one with the grant — came second.
   */
  it('breaks a tie on the same date with the entry’s own order', () => {
    const [entry] = awards;
    if (!entry) throw new Error('missing award');
    const sameDay = (id: string, order: number): AwardEntry => ({
      ...entry,
      id,
      data: { ...entry.data, order },
    });

    const sorted = localiseAwards(
      [sameDay('second', 2), sameDay('first', 1)],
      indexFor('en'),
      'en',
    );

    expect(sorted.map((award) => award.id)).toEqual(['first', 'second']);
    expect(sorted[0]?.order).toBe(1);
  });

  it('lets the date decide before the order does', () => {
    const older = awards.find((entry) => entry.data.id === 'expo-2025-platinum');
    const newer = awards.find((entry) => entry.data.id === 'worldcup-2025');
    if (!older || !newer) throw new Error('missing award');

    // The older award asks to be first; the newer one does not ask at all.
    const sorted = localiseAwards(
      [
        { ...older, id: 'older', data: { ...older.data, order: 1 } },
        { ...newer, id: 'newer', data: { ...newer.data, order: undefined } },
      ],
      indexFor('en'),
      'en',
    );

    expect(sorted.map((award) => award.id)).toEqual(['newer', 'older']);
  });

  it('puts an award with no order after the ones that have one', () => {
    const [entry] = awards;
    if (!entry) throw new Error('missing award');
    const sameDay = (id: string, order?: number) => ({
      ...entry,
      id,
      // `order` is set explicitly, the entry's own value included, so an
      // "unordered" award really has none.
      data: { ...entry.data, order },
    });

    const sorted = localiseAwards(
      [sameDay('unordered'), sameDay('second', 2), sameDay('first', 1)],
      indexFor('en'),
      'en',
    );

    expect(sorted.map((award) => award.id)).toEqual(['first', 'second', 'unordered']);
  });

  it('leaves a grant out rather than empty when there was none', () => {
    const north = localiseAwards(awards, indexFor('th'), 'th').find(
      (award) => award.id === 'expo-2025-north',
    );
    const platinum = localiseAwards(awards, indexFor('th'), 'th').find(
      (award) => award.id === 'expo-2025-platinum',
    );

    expect(north && 'grant' in north).toBe(false);
    expect(platinum?.grant).toContain('10,000');
  });

  it('refuses an award that cites a source which does not exist', () => {
    const broken: AwardEntry = {
      id: 'made-up',
      data: {
        ...(awards[0] as AwardEntry).data,
        sources: [{ id: 'S99' }],
      },
    };
    expect(() => localiseAward(broken, indexFor('th'), 'th')).toThrow('S99');
  });
});

describe('projects', () => {
  /** Every project in the collection, each one named once. */
  const slugs = (): string[] => [...new Set(projects.map((entry) => entry.data.slug))];

  const fileFor = (slug: string, locale: Locale): ProjectEntry => {
    const entry = projects.find(
      (candidate) => candidate.data.slug === slug && candidate.data.locale === locale,
    );
    if (!entry) throw new Error(`no "${slug}" project in ${locale}`);
    return entry;
  };

  it('has one file per language for every project', () => {
    expect(slugs().length).toBeGreaterThan(0);
    expect(projects).toHaveLength(slugs().length * locales.length);
  });

  it('declares a locale that matches its filename', () => {
    for (const entry of projects) {
      expect(entry.id, entry.id).toBe(`${entry.data.slug}.${entry.data.locale}`);
      expect(locales, entry.id).toContain(entry.data.locale);
    }
  });

  it('references the same awards from both languages', () => {
    const refs = (entry: ProjectEntry): string[] =>
      (entry.data.awards ?? []).map((ref) => ref.id).sort();

    for (const slug of slugs()) {
      // One project is one set of awards, however many files state it.
      expect(refs(fileFor(slug, 'th')), slug).toEqual(refs(fileFor(slug, 'en')));
    }
  });

  it('counts the same year in each language’s own era', () => {
    for (const slug of slugs()) {
      const year = (locale: Locale): number => Number(fileFor(slug, locale).data.year);
      // พ.ศ. = ค.ศ. + 543. Two files, one project, one year.
      expect(year('th'), slug).toBe(year('en') + 543);
    }
  });

  it('references only awards and sources that exist', () => {
    const knownAwards = new Set(awards.map((entry) => entry.id));
    const knownSources = new Set(sources.map((entry) => entry.id));

    for (const entry of projects) {
      for (const ref of entry.data.awards ?? []) {
        expect(knownAwards, ref.id).toContain(ref.id);
      }
      for (const ref of entry.data.sources) {
        expect(knownSources, ref.id).toContain(ref.id);
      }
    }
  });

  it('leaves a value it does not have out entirely, rather than empty', () => {
    for (const entry of projects) {
      // Absent is how "nobody has confirmed this" is said (golden rule 1),
      // which is why a key that *is* there has to carry something real: an
      // empty list of results renders a heading over nothing.
      if (entry.data.results !== undefined) {
        expect(entry.data.results.length, entry.id).toBeGreaterThan(0);
      }
      if (entry.data.images !== undefined) {
        expect(entry.data.images.length, entry.id).toBeGreaterThan(0);
      }
      for (const [key, value] of Object.entries(entry.data.community)) {
        if (value === undefined) continue;
        expect(String(value).trim(), `${entry.id} ${key}`).not.toBe('');
      }
    }
  });

  it('gives every result a source of its own', () => {
    // A number is a factual claim like any other (golden rule 8). The schema
    // makes `source` required; this is the same rule read off the data.
    for (const entry of projects) {
      for (const result of entry.data.results ?? []) {
        expect(result.source.id, `${entry.id} → ${result.label}`).toBeTruthy();
      }
    }
  });

  it('returns plain strings with the awards resolved', () => {
    for (const locale of locales) {
      const entry = projects.find((candidate) => candidate.data.locale === locale);
      if (!entry) throw new Error(`no ${locale} project`);

      const project = localiseProject(entry, indexFor(locale), awardMap(locale), locale);

      expect(typeof project.summary).toBe('string');
      expect(project.awards).toHaveLength((entry.data.awards ?? []).length);
      if (project.awards.length > 0) expect(project.awards[0]?.event).toBeTruthy();
      expect(project.sources[0]?.url).toMatch(/^https:\/\//);
      // Whatever the entry does not have, the localised project does not
      // have either — absent, not an empty list.
      expect(project.results === undefined).toBe(entry.data.results === undefined);
      expect(project.images === undefined).toBe(entry.data.images === undefined);
    }
  });

  it('is in the language it was asked for', () => {
    const thai = projects.find((entry) => entry.data.locale === 'th');
    const english = projects.find((entry) => entry.data.locale === 'en');
    if (!thai || !english) throw new Error('expected both languages');

    expect(localiseProject(thai, indexFor('th'), awardMap('th'), 'th').summary).toBe(
      thai.data.summary,
    );
    expect(localiseProject(english, indexFor('en'), awardMap('en'), 'en').summary).toBe(
      english.data.summary,
    );
    // A file whose `locale` disagrees with the page would show the wrong
    // language with nothing to explain it, so it throws instead.
    expect(() => localiseProject(thai, indexFor('en'), awardMap('en'), 'en')).toThrow();
  });
});

describe('timeline', () => {
  it('gives every milestone a source', () => {
    expect(timeline.length).toBeGreaterThan(0);
    for (const entry of timeline) {
      expect(entry.data.sources.length, entry.id).toBeGreaterThan(0);
    }
  });

  it('reads forwards, oldest first', () => {
    const dates = localiseTimeline(timeline, indexFor('en'), 'en').map(
      (item) => item.date,
    );

    expect(dates).toHaveLength(timeline.length);
    // The dates are written `2025-06` or `2025-06-07`, so they sort as text.
    expect([...dates].sort()).toEqual(dates);
  });

  it('shows a month-only date as a month, in the reader’s era', () => {
    const [entry] = timeline;
    if (!entry) throw new Error('no milestones');
    const monthOnly = [
      { ...entry, id: 'month-only', data: { ...entry.data, date: '2025-03' } },
    ];

    const [thai] = localiseTimeline(monthOnly, indexFor('th'), 'th');
    const [english] = localiseTimeline(monthOnly, indexFor('en'), 'en');

    expect(thai?.when).toBe('มี.ค. 2568');
    expect(english?.when).toBe('Mar 2025');
    // No invented day: the entry dates this one to a month.
    expect(english?.when).not.toMatch(/\d{1,2} Mar/);
  });

  it('localises the title and resolves the sources', () => {
    const entry = timeline.find(
      (candidate) => candidate.id === '2025-06-national-exposition',
    );
    if (!entry) throw new Error('no 2025-06-national-exposition milestone');
    const item = localiseTimeline(timeline, indexFor('th'), 'th').find(
      (candidate) => candidate.id === entry.id,
    );

    expect(item?.title).toBe(entry.data.title.th);
    expect(item?.sources.map((source) => source.id)).toEqual(
      entry.data.sources.map((ref) => ref.id),
    );
    expect(item?.sources[0]?.url).toMatch(/^https:\/\//);
  });

  it('leaves a body out when there is none to show', () => {
    for (const item of localiseTimeline(timeline, indexFor('th'), 'th')) {
      const entry = timeline.find((candidate) => candidate.id === item.id);
      expect('body' in item, item.id).toBe(entry?.data.body !== undefined);
    }
  });
});

/** One source by id, so a test can name the one it means. */
function sourceById(id: string): SourceEntry {
  const entry = sourceEntries().find((candidate) => candidate.id === id);
  if (!entry) throw new Error(`sources.json has no ${id}`);
  return entry;
}

describe('a source label', () => {
  it('is the publisher and the date, in the reader’s own era', () => {
    const dated = sourceById('S7');

    const thai = localiseSource(dated, 'th');
    const english = localiseSource(dated, 'en');

    expect(sourceLabel(thai)).toBe(`${thai.publisher} ${thai.date}`);
    expect(sourceLabel(thai)).toContain('2568');
    expect(sourceLabel(english)).toContain('2025');
  });

  it('is the publisher alone when the page carries no date', () => {
    const source = localiseSource(sourceById('S1'), 'th');
    expect(source.date).toBeUndefined();
    expect(sourceLabel(source)).toBe(source.publisher);
    // No trailing space, and nothing standing in for the missing date.
    expect(sourceLabel(source)).toBe(sourceLabel(source).trim());
  });
});

describe('a project URL', () => {
  it('is the slug under /projects, in the reader’s language', () => {
    expect(projectPath('whywaste', 'th')).toBe('/projects/whywaste');
    expect(projectPath('whywaste', 'en')).toBe('/en/projects/whywaste');
  });
});

describe('the citations for one claim', () => {
  const cite = (ids: string[], locale: Locale = 'th'): Citation[] =>
    sourceCitations(ids.map((id) => localiseSource(sourceById(id), locale)));

  it('links each source, in the order given', () => {
    const citations = cite(['S5', 'S7']);

    expect(citations.map((citation) => citation.href)).toEqual([
      sourceById('S5').data.url,
      sourceById('S7').data.url,
    ]);
  });

  it('says the publisher when that is enough to tell them apart', () => {
    const [first, second] = cite(['S5', 'S7']);

    expect(first.label).toBe(sourceLabel(localiseSource(sourceById('S5'), 'th')));
    expect(second.label).toBe(sourceLabel(localiseSource(sourceById('S7'), 'th')));
  });

  /**
   * S1 and S2 are both published by Enactus, so the publisher alone would be
   * the same word twice over, each going somewhere else.
   */
  it('falls back to the title when one publisher is cited twice', () => {
    const citations = cite(['S1', 'S2']);
    const labels = citations.map((citation) => citation.label);

    expect(new Set(labels).size).toBe(2);
    expect(labels).toEqual([
      localiseSource(sourceById('S1'), 'th').title,
      localiseSource(sourceById('S2'), 'th').title,
    ]);
  });

  it('keeps the publisher for the sources that are already unique', () => {
    const labels = cite(['S1', 'S2', 'S5']).map((citation) => citation.label);

    expect(labels[2]).toBe(sourceLabel(localiseSource(sourceById('S5'), 'th')));
  });

  it('disambiguates in whichever language the page is in', () => {
    const labels = cite(['S1', 'S2'], 'en').map((citation) => citation.label);

    expect(labels).toEqual([
      localiseSource(sourceById('S1'), 'en').title,
      localiseSource(sourceById('S2'), 'en').title,
    ]);
  });

  it('has nothing to show for no sources', () => {
    expect(sourceCitations([])).toEqual([]);
  });
});

describe('the project entry ids', () => {
  /**
   * The glob loader builds an id from `slug` when the frontmatter has one, so
   * the pair that has to be unique is slug *and* locale: two files claiming
   * the same id means one language silently loses the project. The loader is
   * told to use both (src/content.config.ts → `generateId`); this is the
   * premise that makes it work.
   */
  it('pair a slug with a locale uniquely', () => {
    const ids = projectEntries().map(
      (entry) => `${entry.data.slug}.${entry.data.locale}`,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cover every language, for every project', () => {
    const entries = projectEntries();
    const slugs = new Set(entries.map((entry) => entry.data.slug));

    for (const slug of slugs) {
      const written = entries
        .filter((entry) => entry.data.slug === slug)
        .map((entry) => entry.data.locale)
        .sort();
      expect(written, slug).toEqual([...locales].sort());
    }
  });
});
