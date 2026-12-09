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

import OurTeam from '../../src/components/sections/OurTeam.astro';
import { about } from '../../src/data/about';
import { site } from '../../src/data/site';
import type { Locale } from '../../src/i18n/utils';
import th from '../../src/i18n/th.json';
import { sourceIndex, sourceLabel, type Source } from '../../src/lib/content';
import { sourceEntries } from './content-fixtures';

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
