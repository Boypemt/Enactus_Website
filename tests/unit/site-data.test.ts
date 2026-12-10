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
import { hasAnyChannel, site, socialChannels } from '../../src/data/site';

describe('site data', () => {
  it('has no invented channel: every social slot is empty', () => {
    expect(Object.values(site.social).every((value) => value === '')).toBe(true);
    expect(socialChannels()).toEqual([]);
    expect(hasAnyChannel()).toBe(false);
  });

  it('has no recruitment form yet, and says so with an empty value', () => {
    expect(site.recruitment.formUrl).toBe('');
    expect(site.recruitment.note).toBeNull();
  });

  it('has no "who can join" line yet, because the team has not confirmed one', () => {
    expect(site.join.whoCanJoin).toBeNull();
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

  it('lists the two partners from docs/CONTENT.md, with names in both languages', () => {
    expect(site.partners).toHaveLength(2);
    for (const partner of site.partners) {
      for (const locale of locales) {
        expect(partner.name[locale].trim(), locale).not.toBe('');
      }
    }
  });

  it('carries the partner contact details CONTENT.md gives, and nothing more', () => {
    const [cmu, rakkaew] = site.partners;

    // Not sa.cmu.ac.th, which docs/CONTENT.md gave and which has no DNS
    // record at all: the footer linked it on every page.
    expect(cmu.url).toBe('https://sdd.oop.cmu.ac.th');
    // Printed by the university on its own page for the division, and by the
    // division on its contact page: +66 5394 3039 / 053-943039.
    expect(cmu.email).toBe('sddcmu@gmail.com');
    expect(cmu.phone).toBe('053-943039');

    expect(rakkaew.url).toBe('https://www.rakkaew.org/');
    expect(rakkaew.email).toBe('contact@rakkaew.org');
    expect(rakkaew.phone).toBe('082-542-9462');
  });

  it('cites a page for every contact detail it publishes', () => {
    for (const partner of site.partners) {
      const hasDetails = partner.email !== '' || partner.phone !== '';
      expect(hasDetails, partner.name.en).toBe(true);
      // A number nobody can check is a number this site does not print.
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
