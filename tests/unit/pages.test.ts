import fs from 'node:fs';
import path from 'node:path';

import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import { SITE_ROUTES } from '../../src/data/routes';
import { localizePath, type Locale } from '../../src/i18n/utils';
import StubPage from '../../src/layouts/StubPage.astro';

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
 * The twelve page files hold nothing but a path, so rendering StubPage at the
 * right URL is the same page the build produces, without twelve imports.
 */
const renderStub = async (routePath: string, locale: Locale): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(StubPage, {
    props: { path: routePath },
    request: new Request(`https://example.com${localizePath(routePath, locale)}`),
  });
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

describe('the stub pages', () => {
  it('exists for every route in both languages', async () => {
    for (const route of SITE_ROUTES) {
      const name = route.path === '/' ? 'index' : route.path.slice(1);
      for (const dir of ['', 'en/']) {
        const file = path.join(repoRoot, `src/pages/${dir}${name}.astro`);
        expect(fs.existsSync(file), file).toBe(true);
      }
    }
  });

  it('shows the h1 from docs/CONTENT.md, and only that', async () => {
    for (const route of SITE_ROUTES) {
      const html = await renderStub(route.path, 'th');
      expect(html.match(/<h1/g), route.path).toHaveLength(1);
      expect(html, route.path).toContain(route.h1.th);
    }
  });

  it('shows the English h1 under /en/', async () => {
    for (const route of SITE_ROUTES) {
      const html = await renderStub(route.path, 'en');
      expect(html, route.path).toContain(route.h1.en);
      expect(html, route.path).toContain('<html lang="en"');
    }
  });

  it('titles every page distinctly within a language', async () => {
    for (const locale of ['th', 'en'] as const) {
      const titles = await Promise.all(
        SITE_ROUTES.map(async (route) => {
          const html = await renderStub(route.path, locale);
          return /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? '';
        }),
      );

      expect(
        titles.every((title) => title !== ''),
        locale,
      ).toBe(true);
      expect(new Set(titles).size, locale).toBe(titles.length);
    }
  });

  it('describes every page with its lead, so no page has an empty description', async () => {
    for (const route of SITE_ROUTES) {
      const html = await renderStub(route.path, 'th');
      expect(html, route.path).toContain(
        `<meta name="description" content="${route.lead.th}">`,
      );
    }
  });

  it('is indexable: a stub is a real page, not a placeholder to hide', async () => {
    const html = await renderStub('/about', 'th');
    expect(html).not.toContain('noindex');
  });

  it('shows no filler: no "coming soon", no lorem, no TODO', async () => {
    for (const route of SITE_ROUTES) {
      const html = await renderStub(route.path, 'th');
      expect(html.toLowerCase(), route.path).not.toContain('lorem');
      expect(html, route.path).not.toContain('TODO');
      expect(html, route.path).not.toContain('เร็ว ๆ นี้');
      expect(html.toLowerCase(), route.path).not.toContain('coming soon');
    }
  });

  it('refuses a path that is not in src/data/routes.ts', async () => {
    const container = await AstroContainer.create();
    await expect(
      container.renderToString(StubPage, {
        props: { path: '/nowhere' },
        request: new Request('https://example.com/nowhere'),
      }),
    ).rejects.toThrow('/nowhere');
  });
});
