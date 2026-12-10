import fs from 'node:fs';
import path from 'node:path';

import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import { SITE_ROUTES } from '../../src/data/routes';
import { localizePath, type Locale } from '../../src/i18n/utils';
import ContactPage from '../../src/layouts/ContactPage.astro';

import NotFoundTh from '../../src/pages/404.astro';
import NotFoundEn from '../../src/pages/en/404.astro';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';

const repoRoot = path.resolve(process.cwd());

const render = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  url: string,
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, { request: new Request(url) });
};

/**
 * A page file holds nothing but its layout, so rendering the layout at the
 * right URL is the page the build produces.
 *
 * Only the contact page is rendered whole here. Every other page reads a
 * content collection, and Astro's content store does not exist under Vitest
 * — their bands are tested one at a time with localised data instead (see
 * home-sections, about-sections, project-sections, achievements and
 * join-sections). What this file can still check for all of them is that the
 * page file exists and points at a real layout, and the site check renders
 * every route for its title, its description and its one h1.
 */
const renderPage = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  routePath: string,
  locale: Locale,
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, {
    request: new Request(`https://example.com${localizePath(routePath, locale)}`),
  });
};

/** The file that serves one route in one language. */
const pageFile = (routePath: string, locale: Locale): string => {
  const name = routePath === '/' ? 'index' : routePath.slice(1);
  const dir = locale === 'th' ? '' : 'en/';
  return path.join(repoRoot, `src/pages/${dir}${name}.astro`);
};

describe('the 404 pages', () => {
  it('uses the 404 keys, in the language of its own path', async () => {
    const thai = await render(NotFoundTh, 'https://example.com/404');
    expect(thai).toContain(th['404.title']);
    expect(thai).toContain(th['404.body']);
    expect(thai).toContain(th['404.cta']);

    const english = await render(NotFoundEn, 'https://example.com/en/404');
    expect(english).toContain(en['404.title']);
    expect(english).toContain(en['404.body']);
    expect(english).toContain(en['404.cta']);
  });

  it('declares the right language', async () => {
    expect(await render(NotFoundTh, 'https://example.com/404')).toContain(
      '<html lang="th"',
    );
    expect(await render(NotFoundEn, 'https://example.com/en/404')).toContain(
      '<html lang="en"',
    );
  });

  it('has exactly one h1, and it is the 404 title', async () => {
    const html = await render(NotFoundTh, 'https://example.com/404');
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(`<h1>${th['404.title']}</h1>`);
  });

  it('sends the reader home, in their own language', async () => {
    expect(await render(NotFoundTh, 'https://example.com/404')).toMatch(
      /<a[^>]*href="\/"[^>]*>\s*กลับหน้าแรก/,
    );
    expect(await render(NotFoundEn, 'https://example.com/en/404')).toMatch(
      /<a[^>]*href="\/en"[^>]*>\s*Go to home page/,
    );
  });

  it('stays out of search results', async () => {
    const html = await render(NotFoundTh, 'https://example.com/404');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it('keeps the header and footer, so a lost visitor can navigate', async () => {
    const html = await render(NotFoundTh, 'https://example.com/404');
    expect(html).toContain('<header');
    expect(html).toContain('<footer');
    expect(html).toContain('href="#main"');
  });
});

describe('the page files', () => {
  it('exists for every route in both languages', () => {
    for (const route of SITE_ROUTES) {
      for (const locale of ['th', 'en'] as const) {
        const file = pageFile(route.path, locale);
        expect(fs.existsSync(file), file).toBe(true);
      }
    }
  });

  it('holds nothing but its layout, so the two languages cannot drift', () => {
    for (const route of SITE_ROUTES) {
      for (const locale of ['th', 'en'] as const) {
        const file = pageFile(route.path, locale);
        const source = fs.readFileSync(file, 'utf8');

        // One import of a layout, and one tag using it. No copy, no markup.
        expect(source, file).toMatch(/import \w+ from '[./]+layouts\/\w+\.astro';/);
        expect(source, file).not.toMatch(/<(section|div|p|h[1-6])\b/);
        // The last page built took StubPage with it (docs/ROADMAP.md 11).
        expect(source, file).not.toContain('StubPage');
      }
    }
  });

  it('serves the same layout at both paths of a route', () => {
    for (const route of SITE_ROUTES) {
      const layoutOf = (locale: Locale): string | undefined =>
        /layouts\/(\w+)\.astro/.exec(
          fs.readFileSync(pageFile(route.path, locale), 'utf8'),
        )?.[1];

      expect(layoutOf('en'), route.path).toBe(layoutOf('th'));
    }
  });
});

describe('the contact page', () => {
  it('shows the h1 and the lead from docs/CONTENT.md, in each language', async () => {
    const route = SITE_ROUTES.find((row) => row.path === '/contact');
    if (!route) throw new Error('src/data/routes.ts has no /contact row');

    for (const locale of ['th', 'en'] as const) {
      const html = await renderPage(ContactPage, '/contact', locale);

      expect(html.match(/<h1/g), locale).toHaveLength(1);
      expect(html, locale).toContain(route.h1[locale]);
      expect(html, locale).toContain(
        `<meta name="description" content="${route.lead[locale]}">`,
      );
      expect(html, locale).toContain(`<html lang="${locale}"`);
    }
  });

  it('titles the page and keeps it indexable', async () => {
    const html = await renderPage(ContactPage, '/contact', 'th');

    expect(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1]?.trim()).toContain(
      th['nav.contact'],
    );
    expect(html).not.toContain('noindex');
  });

  it('shows no lorem, no TODO and no English copy on the Thai page', async () => {
    const html = await renderPage(ContactPage, '/contact', 'th');

    expect(html.toLowerCase()).not.toContain('lorem');
    expect(html).not.toContain('TODO');
    expect(html).not.toContain(en['channels.title']);
  });

  it('keeps the header, the footer and the skip link', async () => {
    const html = await renderPage(ContactPage, '/contact', 'th');

    expect(html).toContain('<header');
    expect(html).toContain('<footer');
    expect(html).toContain('href="#main"');
  });

  it('builds no form: v1 has no backend to post one to', async () => {
    const html = await renderPage(ContactPage, '/contact', 'th');

    expect(html).not.toContain('<form');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('<textarea');
  });
});
