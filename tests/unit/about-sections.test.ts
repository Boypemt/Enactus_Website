/**
 * The about page's bands, each rendered on its own.
 *
 * Same shape as tests/unit/home-sections.test.ts: every band is a renderer,
 * so a test can render one at a Thai URL and at an English one and read the
 * result. What matters on this page is that the language follows the path and
 * that every claim keeps its source.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import EnactusThailand from '../../src/components/sections/EnactusThailand.astro';
import EnactusWorldwide from '../../src/components/sections/EnactusWorldwide.astro';
import OurJourney from '../../src/components/sections/OurJourney.astro';
import OurTeam from '../../src/components/sections/OurTeam.astro';
import { about } from '../../src/data/about';
import { site } from '../../src/data/site';
import type { Locale } from '../../src/i18n/utils';
import th from '../../src/i18n/th.json';
import {
  localiseTimeline,
  sourceCitations,
  sourceIndex,
  sourceLabel,
  type Source,
  type TimelineItem,
} from '../../src/lib/content';
import { sourceEntries, timelineEntries } from './content-fixtures';
import { STACKED_GAP, sideHeadingRows, TOP_MARGIN } from './side-heading-rows';

const url = (locale: Locale): string =>
  locale === 'th' ? 'https://example.com/about' : 'https://example.com/en/about';

type Renderable = Parameters<AstroContainer['renderToString']>[0];

const render = async (
  Component: Renderable,
  locale: Locale,
  props: Record<string, unknown> = {},
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, {
    props,
    request: new Request(url(locale)),
  });
};

const sourcesFor = (ids: string[], locale: Locale): Source[] => {
  const index = sourceIndex(sourceEntries(), locale);
  return ids.map((id) => {
    const source = index.get(id);
    if (!source) throw new Error(`no source ${id}`);
    return source;
  });
};

describe('our team', () => {
  const sources = (locale: Locale): Source[] =>
    sourcesFor(about.ourTeam.sourceIds, locale);

  it('tells who the team is in the language of the path', async () => {
    const thai = await render(OurTeam, 'th', { sources: sources('th') });
    expect(thai).toContain(about.ourTeam.title.th);
    expect(thai).toContain(about.ourTeam.body.th);

    const english = await render(OurTeam, 'en', { sources: sources('en') });
    expect(english).toContain(about.ourTeam.title.en);
    expect(english).toContain(about.ourTeam.body.en);
    expect(english).not.toContain(about.ourTeam.body.th);
  });

  it('cites the page that says so', async () => {
    const list = sources('th');
    const html = await render(OurTeam, 'th', { sources: list });

    expect(list.length).toBeGreaterThan(0);
    for (const source of list) {
      expect(html).toContain(`href="${source.url}"`);
      expect(html).toContain(sourceLabel(source));
    }
  });

  /**
   * docs/CONTENT.md: "Founding year: ⚠️ TEAM. Do not show it until it is
   * provided." No year, no line — not a line with a dash in it.
   */
  it('shows no founding year while the team has not given one', async () => {
    expect(site.about.foundedYear).toBeNull();

    const html = await render(OurTeam, 'th', { sources: sources('th') });
    expect(html).not.toContain(th['about.founded']);
  });

  /** And when the team does give one, it is the reader's own era. */
  it('dates the founding year in the reader’s own era, once there is one', async () => {
    const thai = await render(OurTeam, 'th', {
      sources: sources('th'),
      foundedYear: '2019',
    });
    expect(thai).toContain(th['about.founded']);
    expect(thai).toContain('2562');
    expect(thai).not.toContain('2019');

    const english = await render(OurTeam, 'en', {
      sources: sources('en'),
      foundedYear: '2019',
    });
    expect(english).toContain('2019');
    expect(english).not.toContain('2562');
  });

  it('renders nothing at all for the member list, which does not exist yet', async () => {
    const html = await render(OurTeam, 'th', { sources: sources('th') });

    expect(html).not.toContain('<ul');
    expect(html).not.toContain('<li');
  });
});

describe('Enactus worldwide', () => {
  const sources = (locale: Locale): Source[] =>
    sourcesFor(about.worldwide.sourceIds, locale);

  it('describes the network in the language of the path', async () => {
    const thai = await render(EnactusWorldwide, 'th', { sources: sources('th') });
    expect(thai).toContain(about.worldwide.title.th);
    expect(thai).toContain(about.worldwide.body.th);

    const english = await render(EnactusWorldwide, 'en', { sources: sources('en') });
    expect(english).toContain(about.worldwide.body.en);
    expect(english).not.toContain(about.worldwide.body.th);
  });

  it('lists all four values, as a list and not as cards', async () => {
    const html = await render(EnactusWorldwide, 'th', { sources: sources('th') });

    expect(about.worldwide.values).toHaveLength(4);
    for (const value of about.worldwide.values) {
      expect(html).toContain(value.label.th);
    }
    expect(html.split('<li').length - 1).toBe(4);
    expect(html).not.toContain('rounded-media');
    expect(html).not.toContain('shadow');
  });

  /**
   * An English word sitting in Thai text has to say so, or a screen reader
   * reads "Collaboration" with Thai phonetics.
   */
  it('marks the English term as English, and only on the Thai page', async () => {
    const thai = await render(EnactusWorldwide, 'th', { sources: sources('th') });
    for (const value of about.worldwide.values) {
      expect(thai).toContain(value.term);
    }
    expect(thai.match(/lang="en"/g)).toHaveLength(4);

    // On the English page the label already is that word; showing it twice
    // would read "Integrity (Integrity)".
    const english = await render(EnactusWorldwide, 'en', { sources: sources('en') });
    expect(english).not.toContain('lang="en"');
    expect(english).not.toContain('(Integrity)');
  });

  it('is not shouted: no all-caps value', async () => {
    const html = await render(EnactusWorldwide, 'en', { sources: sources('en') });

    for (const value of about.worldwide.values) {
      expect(html).not.toContain(value.term.toUpperCase());
    }
  });

  it('cites every source the claim rests on, on one line', async () => {
    const list = sources('th');
    const html = await render(EnactusWorldwide, 'th', { sources: list });

    expect(list).toHaveLength(2);
    for (const citation of sourceCitations(list)) {
      expect(html).toContain(`href="${citation.href}"`);
      expect(html).toContain(citation.label);
    }
    expect(html.match(new RegExp(th['source.label'], 'g'))).toHaveLength(1);
  });

  /**
   * Both pages here are published by Enactus, so the publisher alone would
   * put two links reading "Enactus" side by side, each going somewhere else.
   */
  it('tells its two Enactus sources apart', async () => {
    const list = sources('th');
    const html = await render(EnactusWorldwide, 'th', { sources: list });

    // The link text, with the icon and its "opens a new window" note taken off.
    const links = [...html.matchAll(/<a [\s\S]*?<\/a>/g)].map((match) =>
      match[0]
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    const cited = sourceCitations(list).map((citation) => citation.label);

    expect(new Set(cited).size).toBe(2);
    for (const label of cited) {
      expect(links.filter((text) => text.includes(label))).toHaveLength(1);
    }
  });
});

describe('Enactus in Thailand', () => {
  const sources = (locale: Locale): Source[] =>
    sourcesFor(about.thailand.sourceIds, locale);

  it('describes the programme in the language of the path', async () => {
    const thai = await render(EnactusThailand, 'th', { sources: sources('th') });
    expect(thai).toContain(about.thailand.title.th);

    const english = await render(EnactusThailand, 'en', { sources: sources('en') });
    expect(english).toContain(about.thailand.title.en);
    expect(english).not.toContain(about.thailand.activitiesLead.th);
  });

  /**
   * CONTENT.md writes the block as one paragraph ending in a clause that
   * names three activities. The clause introduces the list; the three are
   * its items, in the order CONTENT.md gives them.
   */
  it('sets the three activities as a plain list, in order', async () => {
    const html = await render(EnactusThailand, 'th', { sources: sources('th') });

    expect(about.thailand.activities).toHaveLength(3);
    expect(html).toContain(about.thailand.activitiesLead.th);
    expect(html.split('<li').length - 1).toBe(3);

    const positions = about.thailand.activities.map((activity) =>
      html.indexOf(activity.th),
    );
    expect(positions.every((at) => at > -1)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  /** Three activities are not three steps, so the list is unordered. */
  it('does not number them, because they are not a sequence', async () => {
    const html = await render(EnactusThailand, 'th', { sources: sources('th') });

    expect(html).toContain('<ul');
    expect(html).not.toContain('<ol');
  });

  it('cites the page the claim rests on', async () => {
    const list = sources('th');
    const html = await render(EnactusThailand, 'th', { sources: list });

    expect(list).toHaveLength(1);
    for (const source of list) {
      expect(html).toContain(`href="${source.url}"`);
      expect(html).toContain(sourceLabel(source));
    }
  });
});

describe('our journey', () => {
  const events = (locale: Locale): TimelineItem[] =>
    localiseTimeline(timelineEntries(), sourceIndex(sourceEntries(), locale), locale);

  it('shows every event, oldest first', async () => {
    const list = events('th');
    const html = await render(OurJourney, 'th', { events: list });

    expect(list.length).toBeGreaterThan(0);
    for (const event of list) {
      expect(html).toContain(event.title);
    }

    const positions = list.map((event) => html.indexOf(event.title));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  /**
   * Only the dates are checked, not the whole page: the event titles name
   * "Enactus World Cup 2025" in both languages, so a bare search for 2025
   * would find the title and prove nothing about the date.
   */
  it('dates each event in the reader’s own era', async () => {
    const thai = events('th');
    const thaiHtml = await render(OurJourney, 'th', { events: thai });
    for (const event of thai) {
      expect(event.when).toContain('2568');
      expect(thaiHtml).toContain(event.when);
    }

    const english = events('en');
    const englishHtml = await render(OurJourney, 'en', { events: english });
    for (const event of english) {
      expect(event.when).toContain('2025');
      expect(englishHtml).toContain(event.when);
    }
  });

  it('cites every source of every event', async () => {
    const list = events('th');
    const html = await render(OurJourney, 'th', { events: list });

    for (const event of list) {
      expect(event.sources.length).toBeGreaterThan(0);
      for (const source of event.sources) {
        expect(html).toContain(`href="${source.url}"`);
        expect(html).toContain(sourceLabel(source));
      }
    }
  });

  /** The order is the meaning, so it is an <ol>, not a styled <ul>. */
  it('is an ordered list, because a journey is a sequence', async () => {
    const html = await render(OurJourney, 'th', { events: events('th') });

    expect(html).toContain('<ol');
    expect(html).not.toContain('<ul');
  });

  it('renders nothing at all when there are no events', async () => {
    const html = await render(OurJourney, 'th', { events: [] });
    expect(html.trim()).toBe('');
  });
});

/**
 * Every band on this page is the side-heading layout, so the air between a
 * heading and its content below `lg` is one figure for the whole page — and
 * the same one the project page and the achievements page get, because it
 * belongs to `SideHeading` rather than to each band's first element. It used
 * to be an `mt-5` here and an `mt-8` there, which is how the page came to be
 * 22.5px in three bands and 36px in the fourth.
 */
describe('the about page bands, as one layout', () => {
  const bands = (): {
    name: string;
    band: Renderable;
    props: Record<string, unknown>;
  }[] => [
    {
      name: 'our team',
      band: OurTeam,
      props: { sources: sourcesFor(about.ourTeam.sourceIds, 'th') },
    },
    {
      name: 'Enactus worldwide',
      band: EnactusWorldwide,
      props: { sources: sourcesFor(about.worldwide.sourceIds, 'th') },
    },
    {
      name: 'Enactus in Thailand',
      band: EnactusThailand,
      props: { sources: sourcesFor(about.thailand.sourceIds, 'th') },
    },
    {
      name: 'our journey',
      band: OurJourney,
      props: {
        events: localiseTimeline(
          timelineEntries(),
          sourceIndex(sourceEntries(), 'th'),
          'th',
        ),
      },
    },
  ];

  it('takes the gap under the heading from the layout, and adds none', async () => {
    for (const { name, band, props } of bands()) {
      const rows = sideHeadingRows(await render(band, 'th', props));

      expect(rows, name).toHaveLength(1);
      expect(rows[0]?.content, name).toContain(STACKED_GAP);
      expect(rows[0]?.firstTag, name).not.toMatch(TOP_MARGIN);
    }
  });
});
