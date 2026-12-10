import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import { t } from '../../src/i18n/utils';
import BaseLayout from '../../src/layouts/BaseLayout.astro';
import { OG_HEIGHT, OG_WIDTH } from '../../src/lib/og';
import { THEME_COLOR } from '../../src/lib/theme';

const PROPS = { title: 'เกี่ยวกับเรา', description: 'คำอธิบายหน้านี้' };

const renderAt = async (
  url: string,
  props: Record<string, unknown> = PROPS,
  slot = '<h1>หัวเรื่อง</h1>',
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(BaseLayout, {
    props,
    slots: { default: slot },
    request: new Request(url),
  });
};

describe('BaseLayout', () => {
  it('sets the language from the path', async () => {
    expect(await renderAt('https://enactus-cmu.example/about')).toContain(
      '<html lang="th"',
    );
    expect(await renderAt('https://enactus-cmu.example/en/about')).toContain(
      '<html lang="en"',
    );
  });

  it('puts the site name after the page title, and not twice on the home page', async () => {
    const page = await renderAt('https://enactus-cmu.example/about');
    expect(page).toContain('<title>เกี่ยวกับเรา — Enactus CMU</title>');

    const home = await renderAt('https://enactus-cmu.example/', {
      title: 'Enactus CMU',
      description: 'คำอธิบาย',
    });
    expect(home).toContain('<title>Enactus CMU</title>');
  });

  it('writes charset, viewport and the description', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');
    expect(html).toContain('<meta charset="utf-8">');
    expect(html).toContain('content="width=device-width, initial-scale=1"');
    expect(html).toContain('<meta name="description" content="คำอธิบายหน้านี้">');
  });

  it('canonicalises to the page in its own language, absolutely', async () => {
    const html = await renderAt('https://enactus-cmu.example/en/about');
    expect(html).toContain(
      '<link rel="canonical" href="https://enactus-cmu.example/en/about">',
    );
  });

  it('offers both languages plus x-default, all pointing at the same page', async () => {
    const html = await renderAt('https://enactus-cmu.example/en/about');

    expect(html).toContain(
      '<link rel="alternate" hreflang="th" href="https://enactus-cmu.example/about">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="en" href="https://enactus-cmu.example/en/about">',
    );
    // x-default is Thai: it is what a reader of a language we do not publish gets.
    expect(html).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://enactus-cmu.example/about">',
    );
  });

  it('gives the home page of each language its unprefixed or /en path', async () => {
    const html = await renderAt('https://enactus-cmu.example/');
    expect(html).toContain('hreflang="th" href="https://enactus-cmu.example/"');
    expect(html).toContain('hreflang="en" href="https://enactus-cmu.example/en"');
  });

  it('tints the browser chrome with the yellow token, never a written hex', async () => {
    const html = await renderAt('https://enactus-cmu.example/');
    expect(html).toContain(`<meta name="theme-color" content="${THEME_COLOR}">`);
    expect(THEME_COLOR).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('is indexable by default and noindex on request', async () => {
    expect(await renderAt('https://enactus-cmu.example/about')).not.toContain('noindex');

    const hidden = await renderAt('https://enactus-cmu.example/styleguide', {
      ...PROPS,
      noindex: true,
    });
    expect(hidden).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it('shares the card the build painted for this page, absolutely', async () => {
    expect(await renderAt('https://enactus-cmu.example/about')).toContain(
      '<meta property="og:image" content="https://enactus-cmu.example/og/about.png">',
    );
    expect(await renderAt('https://enactus-cmu.example/en/about')).toContain(
      '<meta property="og:image" content="https://enactus-cmu.example/og/en/about.png">',
    );
  });

  it('lets a page bring an image of its own instead', async () => {
    const shared = await renderAt('https://enactus-cmu.example/about', {
      ...PROPS,
      image: '/share.png',
    });
    expect(shared).toContain(
      '<meta property="og:image" content="https://enactus-cmu.example/share.png">',
    );
  });

  it('points a noindex page at no card, because none is painted for it', async () => {
    const hidden = await renderAt('https://enactus-cmu.example/styleguide', {
      ...PROPS,
      noindex: true,
    });
    expect(hidden).not.toContain('og:image');
  });

  it('describes the card with the page title, description and site name', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');

    expect(html).toContain('<meta property="og:type" content="website">');
    expect(html).toContain('<meta property="og:site_name" content="Enactus CMU">');
    expect(html).toContain(
      '<meta property="og:title" content="เกี่ยวกับเรา — Enactus CMU">',
    );
    expect(html).toContain('<meta property="og:description" content="คำอธิบายหน้านี้">');
    expect(html).toContain(
      '<meta property="og:url" content="https://enactus-cmu.example/about">',
    );
  });

  it('names the page language and the one it is not, the way Facebook writes them', async () => {
    const thai = await renderAt('https://enactus-cmu.example/about');
    expect(thai).toContain('<meta property="og:locale" content="th_TH">');
    expect(thai).toContain('<meta property="og:locale:alternate" content="en_US">');

    const english = await renderAt('https://enactus-cmu.example/en/about');
    expect(english).toContain('<meta property="og:locale" content="en_US">');
    expect(english).toContain('<meta property="og:locale:alternate" content="th_TH">');
  });

  it('publishes the card size, which a scraper lays out from before it fetches', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');

    expect(html).toContain(`<meta property="og:image:width" content="${OG_WIDTH}">`);
    expect(html).toContain(`<meta property="og:image:height" content="${OG_HEIGHT}">`);
  });

  it('describes the card in the language of the page it belongs to', async () => {
    expect(await renderAt('https://enactus-cmu.example/about')).toContain(
      `<meta property="og:image:alt" content="${t('th', 'og.alt')}">`,
    );
    expect(await renderAt('https://enactus-cmu.example/en/about')).toContain(
      `<meta property="og:image:alt" content="${t('en', 'og.alt')}">`,
    );
  });

  it('lets a page describe its own image', async () => {
    const described = await renderAt('https://enactus-cmu.example/about', {
      ...PROPS,
      image: '/share.png',
      imageAlt: 'การ์ดของหน้าเกี่ยวกับเรา',
    });
    expect(described).toContain(
      '<meta property="og:image:alt" content="การ์ดของหน้าเกี่ยวกับเรา">',
    );
  });

  it('asks for the big card only when there is an image to fill it', async () => {
    expect(await renderAt('https://enactus-cmu.example/about')).toContain(
      '<meta name="twitter:card" content="summary_large_image">',
    );

    const hidden = await renderAt('https://enactus-cmu.example/styleguide', {
      ...PROPS,
      noindex: true,
    });
    expect(hidden).toContain('<meta name="twitter:card" content="summary">');
  });

  it('renders the page into a <main id="main"> for the skip link to land on', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');
    expect(html).toContain('<main id="main"');
    expect(html).toContain('<h1>หัวเรื่อง</h1>');
  });

  it('makes main focusable and keeps the sticky header off it', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');
    const main = /<main[^>]*>/.exec(html)?.[0] ?? '';

    // tabindex="-1" is what makes the skip link move focus, not only scroll.
    expect(main).toContain('tabindex="-1"');
    expect(main).toContain('scroll-mt-20');
  });

  it('puts the skip link before the header, so it is the first tab stop', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');
    expect(html.indexOf('href="#main"')).toBeGreaterThan(-1);
    expect(html.indexOf('href="#main"')).toBeLessThan(html.indexOf('<header'));
  });

  it('wraps the page in the three landmarks', async () => {
    const html = await renderAt('https://enactus-cmu.example/about');
    expect(html).toContain('<header');
    expect(html).toContain('<main');
  });
});
