import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import NotFoundTh from '../../src/pages/404.astro';
import NotFoundEn from '../../src/pages/en/404.astro';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';

const render = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  url: string,
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, { request: new Request(url) });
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
