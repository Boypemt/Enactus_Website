/**
 * The home page's bands, each rendered on its own.
 *
 * Every section is a renderer: it is given the content it shows, or it reads
 * it from src/data/home.ts, so a test can render one band at a Thai URL and at
 * an English one and read the result. The two things worth checking in every
 * band are that the language follows the path and that the links are
 * localised — the two mistakes that a build cannot catch.
 */
import fs from 'node:fs';
import path from 'node:path';

import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import AudiencePaths from '../../src/components/sections/AudiencePaths.astro';
import AwardsStrip from '../../src/components/sections/AwardsStrip.astro';
import FeaturedProject from '../../src/components/sections/FeaturedProject.astro';
import Hero from '../../src/components/sections/Hero.astro';
import HowWeWork from '../../src/components/sections/HowWeWork.astro';
import WhatIsEnactus from '../../src/components/sections/WhatIsEnactus.astro';
import { LEAF_MIDRIB, LEAF_OUTLINE } from '../../src/components/ui/LeafFrame.shape';
import { home } from '../../src/data/home';
import { routeFor } from '../../src/data/routes';
import { site } from '../../src/data/site';
import type { Locale } from '../../src/i18n/utils';
import th from '../../src/i18n/th.json';
import {
  localiseAwards,
  sourceIndex,
  sourceLabel,
  type Award,
  type Project,
  type Source,
} from '../../src/lib/content';
import { awardEntries, projectFor, sourceEntries } from './content-fixtures';

const url = (locale: Locale, path = '/'): string =>
  locale === 'th' ? `https://example.com${path}` : `https://example.com/en${path}`;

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

const countOf = (html: string, pattern: RegExp): number =>
  (html.match(pattern) ?? []).length;

/** Astro escapes quotes and apostrophes in text, so compare copy like for like. */
const asHtml = (text: string): string =>
  text.replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const homeRoute = routeFor('/');
if (!homeRoute) throw new Error('src/data/routes.ts has no row for /');

describe('the hero', () => {
  it('shows the kicker, the h1 and the lead in the language of the path', async () => {
    const thai = await render(Hero, 'th');
    expect(thai).toContain(home.hero.kicker.th);
    expect(thai).toContain(homeRoute.h1.th);
    expect(thai).toContain(homeRoute.lead.th);

    const english = await render(Hero, 'en');
    expect(english).toContain(home.hero.kicker.en);
    expect(english).toContain(homeRoute.h1.en);
    expect(english).toContain(homeRoute.lead.en);
    expect(english).not.toContain(homeRoute.h1.th);
  });

  it('is the page h1, exactly once, and names its own band', async () => {
    const html = await render(Hero, 'th');
    expect(countOf(html, /<h1\b/g)).toBe(1);
    expect(html).toContain('id="hero-title"');
    expect(html).toContain('aria-labelledby="hero-title"');
  });

  it('links both actions, localised for the page', async () => {
    const thai = await render(Hero, 'th');
    expect(thai).toContain('href="/projects"');
    expect(thai).toContain('href="/join"');

    const english = await render(Hero, 'en');
    expect(english).toContain('href="/en/projects"');
    expect(english).toContain('href="/en/join"');
    expect(english).not.toContain('href="/projects"');
  });

  it('uses both action labels from the approved copy', async () => {
    const html = await render(Hero, 'th');
    expect(html).toContain(home.hero.actions.primary.label.th);
    expect(html).toContain(home.hero.actions.secondary.label.th);
  });

  /**
   * The contrast rule the band exists to obey: a yellow fill on a yellow field
   * cannot be seen, so neither action may be the `primary` variant.
   */
  it('never puts a yellow button on the yellow field', async () => {
    const html = await render(Hero, 'th');
    expect(html).toContain('on-yellow bg-yellow');
    const buttons = html.match(/<a[^>]*class="[^"]*rounded-control[^"]*"/g) ?? [];
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button).not.toContain('bg-yellow');
    }
  });

  /**
   * The same glob the component uses (src/components/sections/Hero.astro):
   * the photo is whatever `hero.*` the team has uploaded, and there is no
   * prop to hand one in, so the test reads the folder the component reads.
   */
  const heroPhotos = (): string[] =>
    fs
      .readdirSync(path.join(process.cwd(), 'src/assets/images'))
      .filter((name) => /^hero\.(jpg|jpeg|png|webp|avif)$/.test(name));

  it('draws the leaf, and a photo only once there is one to show', async () => {
    const html = await render(Hero, 'th');
    const photos = heroPhotos();

    if (photos.length === 0 || home.hero.imageAlt.th === '') {
      // No photo, or none with alt text in this language: the leaf is drawn
      // empty and no image is rendered at all (golden rules 1 and 6).
      expect(html).toContain(LEAF_OUTLINE);
      expect(html).not.toContain('<img');
      expect(html).not.toContain('<picture');
    } else {
      // With a photo the blade becomes the mask the photo is cut to, so the
      // path arrives URL-encoded rather than as a drawn `<path>`.
      expect(decodeURIComponent(html)).toContain(LEAF_OUTLINE);
      expect(html).toContain('<img');
      expect(html).toContain(asHtml(home.hero.imageAlt.th));
      // One file, or the glob would have to choose between them.
      expect(photos, photos.join(', ')).toHaveLength(1);
    }
  });
});

describe('the awards strip', () => {
  const awards = (locale: Locale): Award[] =>
    localiseAwards(awardEntries(), sourceIndex(sourceEntries(), locale), locale);

  it('shows every award it is given, in the order it is given them', async () => {
    const list = awards('th');
    const html = await render(AwardsStrip, 'th', { awards: list });

    expect(list.length).toBeGreaterThan(0);
    for (const award of list) {
      expect(html, award.id).toContain(award.result);
      expect(html, award.id).toContain(award.event);
    }

    // `getAwards()` hands them over newest first, and the strip keeps that
    // order rather than sorting again with a rule of its own.
    const positions = list.map((award) => html.indexOf(award.result));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  /**
   * The strip shows them in the order `getAwards()` gives them, so the
   * headline award of the Exposition leads its day here too.
   */
  it('puts the platinum award before the regional one', async () => {
    const list = awards('th');
    const html = await render(AwardsStrip, 'th', { awards: list });

    const platinum = list.find((award) => award.id === 'expo-2025-platinum');
    const north = list.find((award) => award.id === 'expo-2025-north');
    expect(platinum).toBeDefined();
    expect(north).toBeDefined();

    expect(html.indexOf(platinum?.result ?? '')).toBeLessThan(
      html.indexOf(north?.result ?? ''),
    );
  });

  it('dates each award in the reader’s own era', async () => {
    const thai = await render(AwardsStrip, 'th', { awards: awards('th') });
    const english = await render(AwardsStrip, 'en', { awards: awards('en') });

    for (const award of awards('th')) {
      expect(thai, award.id).toContain(award.year);
      // The Buddhist era year is not left in the badge on the English page.
      expect(english, award.id).not.toContain(`>${award.year}<`);
    }
    for (const award of awards('en')) {
      expect(english, award.id).toContain(award.year);
      expect(thai, award.id).not.toContain(`>${award.year}<`);
    }
  });

  /** Golden rule 8: every award on the site links to the page that says so. */
  it('links every source of every award', async () => {
    const list = awards('th');
    const html = await render(AwardsStrip, 'th', { awards: list });

    for (const award of list) {
      expect(award.sources.length).toBeGreaterThan(0);
      for (const source of award.sources) {
        expect(html).toContain(`href="${source.url}"`);
        expect(html).toContain(sourceLabel(source));
      }
    }
    expect(html).toContain(th['source.label']);
  });

  /**
   * One award is one claim, however many pages reported it: three awards mean
   * three "ที่มา:" lines, not one per source.
   */
  it('gives each award a single source line, not one per source', async () => {
    const list = awards('th');
    const html = await render(AwardsStrip, 'th', { awards: list });

    const citations = list.reduce((total, award) => total + award.sources.length, 0);
    expect(citations).toBeGreaterThan(list.length);
    expect(countOf(html, new RegExp(th['source.label'], 'g'))).toBe(list.length);
  });

  it('is rows separated by a rule, not a grid of cards', async () => {
    const list = awards('th');
    const html = await render(AwardsStrip, 'th', { awards: list });
    expect(html).toContain('border-line');
    expect(html).not.toContain('shadow');
    expect(html).not.toContain('rounded-media');
    // One rule between each pair of rows: the first row opens the band, so
    // it carries no rule above it.
    expect(countOf(html, /border-t(?![-\w])/g)).toBe(list.length - 1);
  });

  it('renders nothing at all when there are no awards', async () => {
    const html = await render(AwardsStrip, 'th', { awards: [] });
    expect(html.trim()).toBe('');
  });
});

describe('what Enactus is', () => {
  const sourcesFor = (locale: Locale): Source[] =>
    home.whatIsEnactus.sourceIds.map((id) => {
      const source = sourceIndex(sourceEntries(), locale).get(id);
      if (!source) throw new Error(`sources.json has no ${id}`);
      return source;
    });

  it('explains the name in the language of the path', async () => {
    const thai = await render(WhatIsEnactus, 'th', { sources: sourcesFor('th') });
    expect(thai).toContain(home.whatIsEnactus.title.th);
    expect(thai).toContain(asHtml(home.whatIsEnactus.body.th));

    const english = await render(WhatIsEnactus, 'en', { sources: sourcesFor('en') });
    expect(english).toContain(home.whatIsEnactus.title.en);
    expect(english).toContain(asHtml(home.whatIsEnactus.body.en));
  });

  it('pairs each English word with its meaning in a definition list', async () => {
    const html = await render(WhatIsEnactus, 'th', { sources: sourcesFor('th') });

    expect(countOf(html, /<dt\b/g)).toBe(3);
    expect(countOf(html, /<dd\b/g)).toBe(3);
    for (const row of home.whatIsEnactus.meaning) {
      expect(html).toContain(`>${row.emphasis}</b>`);
      expect(html).toContain(row.word.slice(row.emphasis.length));
      expect(html).toContain(row.gloss.th);
    }
  });

  it('marks the English terms as English on the Thai page only', async () => {
    const thai = await render(WhatIsEnactus, 'th', { sources: sourcesFor('th') });
    expect(countOf(thai, /<dt[^>]*lang="en"/g)).toBe(3);

    const english = await render(WhatIsEnactus, 'en', { sources: sourcesFor('en') });
    expect(english).not.toContain('lang="en"');
  });

  /**
   * The point of the block is which letters make the name, so they are marked
   * twice: 700 against the term's 600, and leaf. The term itself used to be
   * 700, which left the `<b>` with nowhere to go — the heading face has 600
   * and 700 only — and the emphasis did not show at all.
   */
  it('marks the letters the name is built from', async () => {
    const html = await render(WhatIsEnactus, 'th', { sources: [] });

    for (const row of home.whatIsEnactus.meaning) {
      expect(html).toContain(`font-bold">${row.emphasis}</b>`);
    }
    expect(html).toContain('text-leaf');
    // The term carries the lighter of the two weights, or there is no step.
    expect(html).toContain('font-semibold');
    expect(html).not.toMatch(/<dt class="[^"]*font-bold/);
  });

  it('is not shouted: no all-caps term and no numbering', async () => {
    const html = await render(WhatIsEnactus, 'th', { sources: sourcesFor('th') });
    expect(html).not.toContain('uppercase');
    expect(html).not.toContain('<ol');
    for (const row of home.whatIsEnactus.meaning) {
      expect(html).not.toContain(row.word.toUpperCase());
    }
  });

  it('links the sources the claim rests on, on one line', async () => {
    const list = sourcesFor('th');
    const html = await render(WhatIsEnactus, 'th', { sources: list });

    // More than one page, and still one "ที่มา:" line for the claim.
    expect(list.length).toBeGreaterThan(1);
    for (const source of list) {
      expect(html).toContain(`href="${source.url}"`);
      expect(html).toContain(sourceLabel(source));
    }
    expect(countOf(html, new RegExp(th['source.label'], 'g'))).toBe(1);
  });
});

describe('the audience paths', () => {
  it('shows all three rows in the language of the path', async () => {
    const thai = await render(AudiencePaths, 'th');
    for (const path of home.audiencePaths) {
      expect(thai).toContain(path.title.th);
      expect(thai).toContain(path.text.th);
      expect(thai).toContain(path.action.label.th);
    }

    const english = await render(AudiencePaths, 'en');
    for (const path of home.audiencePaths) {
      expect(english).toContain(path.title.en);
      expect(english).toContain(asHtml(path.text.en));
    }
  });

  it('localises every button, and sends each one to its own page', async () => {
    const thai = await render(AudiencePaths, 'th');
    expect(thai).toContain('href="/contact"');
    expect(thai).toContain('href="/join"');

    const english = await render(AudiencePaths, 'en');
    expect(english).toContain('href="/en/contact"');
    expect(english).toContain('href="/en/join"');
  });

  it('keeps the heading outline flat: three h2s and no h3', async () => {
    const html = await render(AudiencePaths, 'th');
    expect(countOf(html, /<h2\b/g)).toBe(3);
    expect(html).not.toContain('<h3');
  });

  it('is plain blocks, not three identical cards', async () => {
    const html = await render(AudiencePaths, 'th');
    expect(html).not.toContain('shadow');
    expect(html).not.toContain('rounded-media');
    expect(html).not.toContain('border-line');
  });

  /** The icon is a hint beside the title; the title is what carries the meaning. */
  it('hides its icons from screen readers', async () => {
    const html = await render(AudiencePaths, 'th');
    expect(countOf(html, /<svg/g)).toBe(3);
    expect(countOf(html, /aria-hidden="true"/g)).toBe(3);
    expect(html).not.toContain('role="img"');
  });
});

describe('the featured project', () => {
  const featured = (locale: Locale): Project =>
    projectFor(home.featuredProject.slug, locale);

  it('tells the project in the language of the path', async () => {
    const project = featured('th');
    const html = await render(FeaturedProject, 'th', { project });

    expect(html).toContain(project.title);
    expect(html).toContain(project.summary);
    expect(html).toContain(project.community.name);
    expect(html).toContain(home.featuredProject.action.label.th);

    const english = featured('en');
    const englishHtml = await render(FeaturedProject, 'en', { project: english });
    expect(englishHtml).toContain(asHtml(english.summary));
    expect(englishHtml).toContain(asHtml(english.community.name));
    expect(englishHtml).not.toContain(project.summary);
  });

  it('links on to the project, localised', async () => {
    expect(await render(FeaturedProject, 'th', { project: featured('th') })).toContain(
      'href="/projects"',
    );
    expect(await render(FeaturedProject, 'en', { project: featured('en') })).toContain(
      'href="/en/projects"',
    );
  });

  /**
   * A badge beside a project title has room for a label, not a sentence, so
   * it shows the award's short label. The full result still has to be
   * reachable — the achievements page states it in full.
   */
  it('badges every award with its short label, not the whole result', async () => {
    const project = featured('th');
    const html = await render(FeaturedProject, 'th', { project });

    expect(project.awards.length).toBeGreaterThan(0);
    for (const award of project.awards) {
      expect(award.shortLabel, award.id).toBeDefined();
      expect(html).toContain(award.shortLabel);
      expect(html).not.toContain(award.result);
    }
  });

  it('falls back to the full result for an award with no short label', async () => {
    const project = featured('th');
    const [first, ...rest] = project.awards;
    if (!first) throw new Error('the featured project has no awards');
    const withoutLabel = { ...first };
    delete withoutLabel.shortLabel;

    const html = await render(FeaturedProject, 'th', {
      project: { ...project, awards: [withoutLabel, ...rest] },
    });

    expect(html).toContain(first.result);
  });

  /**
   * The awards strip is a few hundred pixels up the same page and already
   * cites every one of these. Golden rule 8 asks that the claim be checkable
   * on the page, and it is — once, not twice.
   */
  it('leaves the citations to the awards strip above it', async () => {
    const project = featured('th');
    const html = await render(FeaturedProject, 'th', { project });

    expect(project.awards.flatMap((award) => award.sources).length).toBeGreaterThan(0);
    expect(html).not.toContain(th['source.label']);
    for (const award of project.awards) {
      for (const source of award.sources) {
        expect(html).not.toContain(`href="${source.url}"`);
      }
    }
  });

  /**
   * With no photo the panel shows the whole leaf, stem and all. The midrib on
   * its own read as an image that had failed to load; a leaf reads as a
   * placeholder somebody meant to put there. It is inverted for the forest
   * panel behind it, or the blade would not be visible at all.
   */
  it('shows the whole leaf, inverted for the dark panel, while there is no photo', async () => {
    const html = await render(FeaturedProject, 'th', { project: featured('th') });

    expect(html).toContain(LEAF_OUTLINE);
    expect(html).toContain(LEAF_MIDRIB);
    expect(html).toContain('blade-on-dark');
    expect(html).toContain('stem-on-dark');
    expect(html).toContain('midrib-on-fill-dark');
    expect(html).toContain('bg-forest');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<picture');
  });

  it('renders nothing when the project is missing from this language', async () => {
    const html = await render(FeaturedProject, 'th', { project: undefined });
    expect(html.trim()).toBe('');
  });
});

describe('how we work with communities', () => {
  /**
   * The flag is the point of this band: the steps are the general Enactus
   * approach and the team has not confirmed them (CONTENT_GAPS item 11), so
   * today the home page must not show them at all.
   */
  it('renders nothing while the team has not confirmed the steps', async () => {
    expect(site.flags.showHowWeWork).toBe(false);
    const html = await render(HowWeWork, 'th');
    expect(html.trim()).toBe('');
  });

  it('shows the four steps, in order, once the flag is on', async () => {
    const html = await render(HowWeWork, 'th', { show: true });

    expect(html).toContain(home.howWeWork.title.th);
    expect(countOf(html, /<li\b/g)).toBe(4);
    expect(html).toContain('<ol');

    let at = 0;
    for (const step of home.howWeWork.steps) {
      const found = html.indexOf(step.title.th, at);
      expect(found, step.title.th).toBeGreaterThan(-1);
      expect(html).toContain(step.body.th);
      at = found;
    }
  });

  it('follows the language of the path', async () => {
    const html = await render(HowWeWork, 'en', { show: true });
    expect(html).toContain(home.howWeWork.title.en);
    expect(html).toContain(home.howWeWork.steps[0]?.body.en ?? '');
    expect(html).not.toContain(home.howWeWork.title.th);
  });
});
