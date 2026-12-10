import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import th from '../../src/i18n/th.json';
import { localizePath, locales } from '../../src/i18n/utils';
import {
  HEADER_NAV_ROUTES,
  SITE_ROUTES,
  ctaRoute,
  inLocale,
  routeFor,
} from '../../src/data/routes';
import {
  hasAnyChannel,
  site,
  socialChannels,
  type SocialLinks,
} from '../../src/data/site';

/** Four empty slots: the state the data is in until the team fills one. */
const NO_CHANNEL: SocialLinks = { facebook: '', instagram: '', line: '', email: '' };

describe('site data', () => {
  it('has nothing to show while every social slot is empty', () => {
    expect(socialChannels(NO_CHANNEL)).toEqual([]);
    expect(hasAnyChannel(NO_CHANNEL)).toBe(false);
  });

  it('counts a channel wherever the team has given us a value', () => {
    const filled = Object.values(site.social).filter((value) => value !== '');

    expect(socialChannels()).toHaveLength(filled.length);
    expect(hasAnyChannel()).toBe(filled.length > 0);
    // The default argument is the live data, so every page that calls these
    // with no argument sees exactly what src/data/site.ts holds.
    expect(socialChannels()).toEqual(socialChannels(site.social));
  });

  it('either links a recruitment form or leaves the value empty', () => {
    const { formUrl, note } = site.recruitment;

    // Empty is how "no open round we can link to" is said (golden rule 1).
    // Anything else is a link the join page opens in a new tab.
    if (formUrl !== '') expect(formUrl).toMatch(/^https:\/\//);
    // Null means "use the approved default line". A note the team has given
    // us is written in both languages, like every other string on the site.
    if (note !== null) {
      for (const locale of locales) expect(note[locale].trim(), locale).not.toBe('');
    }
  });

  it('writes the "who can join" line in both languages, or not at all', () => {
    const line = site.join.whoCanJoin;

    // Null is the whole point: docs/CONTENT.md marks the line ⚠️ TEAM and
    // gives a draft only, so the join page renders no block for it.
    if (line !== null) {
      for (const locale of locales) expect(line[locale].trim(), locale).not.toBe('');
    }
  });

  it('keeps the unconfirmed "how we work" block hidden', () => {
    expect(site.flags.showHowWeWork).toBe(false);
    expect(site.flags.showProjectStatus).toBe(false);
  });

  it('renders only the channels that have a value', () => {
    const channels = socialChannels({
      facebook: 'https://facebook.example/team',
      instagram: '',
      line: '',
      email: 'team@example.org',
    });

    expect(channels.map((channel) => channel.key)).toEqual(['facebook', 'email']);
    expect(channels[0].href).toBe('https://facebook.example/team');
    expect(channels[1].href).toBe('mailto:team@example.org');
    // For email the label is the address, because that is the useful thing to read.
    expect(channels[1].label).toBe('team@example.org');
  });

  it('gives every partner a link, over https', () => {
    for (const partner of site.partners) {
      expect(partner.url, partner.name.en).toMatch(/^https:\/\//);
    }
  });

  it('names every partner in both languages', () => {
    expect(site.partners.length).toBeGreaterThan(0);
    for (const partner of site.partners) {
      for (const locale of locales) {
        expect(partner.name[locale].trim(), locale).not.toBe('');
      }
    }
  });

  it('prints a contact detail only in a form a reader can use', () => {
    for (const partner of site.partners) {
      // Empty means the organisation publishes none, and the page shows
      // nothing for it. A value that is there has to work as a link: the
      // contact page turns it into `mailto:` and `tel:` (src/lib/links.ts).
      if (partner.email !== '') {
        expect(partner.email, partner.name.en).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
      }
      if (partner.phone !== '') {
        expect(partner.phone, partner.name.en).toMatch(/^\d[\d\s-]*\d$/);
      }
    }
  });

  it('links no host that has been checked and found dead', () => {
    // docs/CONTENT.md gave sa.cmu.ac.th for the Student Development
    // Division. It has no DNS record at all, so the footer of every page
    // linked nowhere; the division's own site is sdd.oop.cmu.ac.th.
    for (const partner of site.partners) {
      expect(partner.url, partner.name.en).not.toContain('sa.cmu.ac.th');
    }
  });

  it('cites a page for every contact detail it publishes', () => {
    for (const partner of site.partners) {
      // An organisation with nothing to show needs no source. One with a
      // number does: a number nobody can check is a number this site does
      // not print (golden rule 8).
      if (partner.email === '' && partner.phone === '') continue;
      expect(partner.sourceIds.length, partner.name.en).toBeGreaterThan(0);
    }
  });

  it('names only sources that exist in src/content/sources.json', () => {
    const ids = new Set(
      (
        JSON.parse(
          fs.readFileSync(path.join(process.cwd(), 'src/content/sources.json'), 'utf8'),
        ) as { id: string }[]
      ).map((source) => source.id),
    );

    for (const partner of site.partners) {
      for (const id of partner.sourceIds) {
        expect(ids, `${partner.name.en} cites ${id}`).toContain(id);
      }
    }
  });
});

describe('site routes', () => {
  it('is the sitemap from docs/PROJECT_BRIEF.md, home first', () => {
    expect(SITE_ROUTES.map((route) => route.path)).toEqual([
      '/',
      '/about',
      '/projects',
      '/achievements',
      '/join',
      '/contact',
    ]);
  });

  it('has no duplicate path', () => {
    const paths = SITE_ROUTES.map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('names every label and title with a key that exists in th.json', () => {
    const keys = Object.keys(th);
    for (const route of SITE_ROUTES) {
      expect(keys, route.path).toContain(route.navKey);
      expect(keys, route.path).toContain(route.titleKey);
    }
  });

  it('gives every page an h1 and a lead in both languages', () => {
    for (const route of SITE_ROUTES) {
      for (const locale of locales) {
        expect(inLocale(route.h1, locale).trim(), `${route.path} h1 ${locale}`).not.toBe(
          '',
        );
        expect(
          inLocale(route.lead, locale).trim(),
          `${route.path} lead ${locale}`,
        ).not.toBe('');
      }
    }
  });

  it('translates every h1, rather than repeating the Thai in English', () => {
    for (const route of SITE_ROUTES) {
      expect(route.h1.en, route.path).not.toBe(route.h1.th);
      expect(route.lead.en, route.path).not.toBe(route.lead.th);
    }
  });

  it('makes contact the call to action, and keeps it out of the header nav', () => {
    expect(ctaRoute().path).toBe('/contact');
    expect(HEADER_NAV_ROUTES.map((route) => route.path)).not.toContain('/contact');
    expect(HEADER_NAV_ROUTES).toHaveLength(SITE_ROUTES.length - 1);
  });

  it('finds a row by path, and nothing for a page that is not one', () => {
    expect(routeFor('/join')?.navKey).toBe('nav.join');
    expect(routeFor('/en/join')).toBeUndefined();
    expect(routeFor('/styleguide')).toBeUndefined();
  });

  it('gives every page a distinct path in each language', () => {
    for (const locale of locales) {
      const paths = SITE_ROUTES.map((route) => localizePath(route.path, locale));
      expect(new Set(paths).size, locale).toBe(paths.length);
      for (const path of paths) {
        expect(path.startsWith('/'), path).toBe(true);
      }
    }
  });
});
