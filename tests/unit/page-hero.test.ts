/**
 * PageHero is the top of every page that is not the home page, so the things
 * worth pinning are that it reads its words from the route table rather than
 * from the page, that it is the page's one h1, and that it does not grow into
 * a second home hero.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import PageHero from '../../src/components/sections/PageHero.astro';
import { routeFor, SITE_ROUTES } from '../../src/data/routes';
import type { Locale } from '../../src/i18n/utils';

const url = (locale: Locale, path: string): string =>
  locale === 'th' ? `https://example.com${path}` : `https://example.com/en${path}`;

const render = async (locale: Locale, path = '/about'): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(PageHero, {
    props: { path },
    request: new Request(url(locale, path)),
  });
};

const renderWith = async (
  locale: Locale,
  props: Record<string, unknown>,
  slots?: Record<string, string>,
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(PageHero, {
    props,
    ...(slots === undefined ? {} : { slots }),
    request: new Request(url(locale, '/projects/whywaste')),
  });
};

const about = routeFor('/about');
if (!about) throw new Error('src/data/routes.ts has no row for /about');

describe('PageHero', () => {
  /**
   * The lead is two or three lines, and Chromium's Thai dictionary will break
   * เครือข่าย after เครือ — both halves are words — which is where the line
   * ended at most widths. Balanced lines take the break somewhere else.
   */
  it('balances the lead, so a Thai compound word is not split', async () => {
    expect(await render('th')).toContain('text-balance');
  });

  it('shows the route’s h1 and lead in the language of the path', async () => {
    const thai = await render('th');
    expect(thai).toContain(about.h1.th);
    expect(thai).toContain(about.lead.th);

    const english = await render('en');
    expect(english).toContain(about.h1.en);
    expect(english).toContain(about.lead.en);
    expect(english).not.toContain(about.h1.th);
  });

  it('is the page’s one h1, and names its own band', async () => {
    const html = await render('th');

    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('id="page-title"');
    expect(html).toContain('aria-labelledby="page-title"');
  });

  it('sits on the yellow field, like the home hero', async () => {
    expect(await render('th')).toContain('bg-yellow');
  });

  /**
   * The signature element belongs to the home page (DESIGN_SYSTEM.md), and
   * the inner pages are calm. No leaf, no buttons, no kicker.
   */
  it('is not a second home hero', async () => {
    const html = await render('th');

    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('aspect-5/6');
  });

  it('works for every route in the table', async () => {
    for (const route of SITE_ROUTES) {
      const html = await render('th', route.path);
      expect(html, route.path).toContain(route.h1.th);
    }
  });

  it('refuses a path the route table does not have', async () => {
    await expect(render('th', '/nope')).rejects.toThrow(/no row for \/nope/);
  });
});

/**
 * A generated page has no row in the route table: a project's title and
 * summary are in the content collection.
 */
describe('PageHero on a page that is not in the route table', () => {
  it('shows the title and lead it is given', async () => {
    const html = await renderWith('th', {
      title: 'CMU WhyWaste',
      lead: 'เปลี่ยนใบไม้แห้งให้เป็นจาน',
    });

    expect(html).toContain('<h1');
    expect(html).toContain('CMU WhyWaste');
    expect(html).toContain('เปลี่ยนใบไม้แห้งให้เป็นจาน');
  });

  it('works with a title and no lead', async () => {
    const html = await renderWith('th', { title: 'CMU WhyWaste' });

    expect(html).toContain('CMU WhyWaste');
    expect(html).not.toContain('text-lead');
  });

  it('refuses to render with neither a path nor a title', async () => {
    await expect(renderWith('th', {})).rejects.toThrow('path');
  });

  it('shows the way back when there is one', async () => {
    const html = await renderWith('th', {
      title: 'CMU WhyWaste',
      back: { href: '/projects', label: 'กลับไปหน้าโครงการ' },
    });

    expect(html).toContain('href="/projects"');
    expect(html).toContain('กลับไปหน้าโครงการ');
  });

  it('has no back link unless it is given one', async () => {
    expect(await renderWith('th', { title: 'CMU WhyWaste' })).not.toContain(
      'href="/projects"',
    );
  });

  /** The project page's facts line sits under the lead, inside the hero. */
  it('shows what the meta slot is given, under the lead', async () => {
    const html = await renderWith(
      'th',
      { title: 'CMU WhyWaste', lead: 'เปลี่ยนใบไม้แห้งให้เป็นจาน' },
      { meta: '<p>ปี 2568</p>' },
    );

    expect(html).toContain('ปี 2568');
    expect(html.indexOf('เปลี่ยนใบไม้แห้งให้เป็นจาน')).toBeLessThan(html.indexOf('ปี 2568'));
  });

  /** Nothing in the slot, nothing in the markup: no empty box under the lead. */
  it('adds nothing when the slot is empty', async () => {
    const bare = await renderWith('th', { title: 'CMU WhyWaste' });

    expect(bare).not.toContain('mt-6');
  });
});
