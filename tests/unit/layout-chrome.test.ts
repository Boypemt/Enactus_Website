import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import LanguageSwitcher from '../../src/components/layout/LanguageSwitcher.astro';
import SkipLink from '../../src/components/layout/SkipLink.astro';
import th from '../../src/i18n/th.json';
import en from '../../src/i18n/en.json';

const renderAt = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  url: string,
  props: Record<string, unknown> = {},
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, { props, request: new Request(url) });
};

describe('SkipLink', () => {
  it('points at the main landmark BaseLayout renders', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/about');
    expect(html).toContain('href="#main"');
  });

  it('says it in the page language', async () => {
    expect(await renderAt(SkipLink, 'https://example.com/about')).toContain(
      th['a11y.skip'],
    );
    expect(await renderAt(SkipLink, 'https://example.com/en/about')).toContain(
      en['a11y.skip'],
    );
  });

  it('is hidden until focused, and then visible', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/');
    expect(html).toContain('sr-only');
    expect(html).toContain('focus:not-sr-only');
  });

  it('carries on-dark, so its focus ring is yellow rather than leaf on forest', async () => {
    const html = await renderAt(SkipLink, 'https://example.com/');
    expect(html).toContain('on-dark');
    expect(html).toContain('focus:bg-forest');
  });
});

describe('LanguageSwitcher', () => {
  it('links the other language to the same page, in both directions', async () => {
    const onThai = await renderAt(LanguageSwitcher, 'https://example.com/achievements');
    expect(onThai).toContain('href="/en/achievements"');

    const onEnglish = await renderAt(
      LanguageSwitcher,
      'https://example.com/en/achievements',
    );
    expect(onEnglish).toContain('href="/achievements"');
  });

  it('keeps the home page of each language at its own path', async () => {
    expect(await renderAt(LanguageSwitcher, 'https://example.com/')).toContain(
      'href="/en"',
    );
    expect(await renderAt(LanguageSwitcher, 'https://example.com/en')).toContain(
      'href="/"',
    );
  });

  it('does not link the language you are already reading', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/join');

    // One link only: the other language.
    expect(html.match(/<a\b/g)).toHaveLength(1);
    expect(html).toContain('aria-current="true"');
    expect(html).not.toContain('href="/join"');
  });

  it('says which language a link leads to, with hreflang', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/join');
    expect(html).toContain('hreflang="en"');
  });

  it('names each language in full for a screen reader, after the visible label', async () => {
    const thai = await renderAt(LanguageSwitcher, 'https://example.com/join');
    expect(thai).toContain('TH');
    expect(thai).toContain('EN');
    // WCAG 2.5.3: the accessible name contains the visible text rather than
    // replacing it, so the full name is appended and not an aria-label.
    expect(thai).not.toContain('aria-label="ภาษา');
    expect(thai).toContain(th['lang.en.full']);
    expect(thai).toContain(th['lang.th.full']);

    const english = await renderAt(LanguageSwitcher, 'https://example.com/en/join');
    expect(english).toContain(en['lang.th.full']);
  });

  it('is a group rather than a nav, so it can appear twice on a page', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/');
    expect(html).toContain('role="group"');
    expect(html).toContain(`aria-label="${th['nav.language']}"`);
    expect(html).not.toContain('<nav');
  });

  it('gives each item a tap target over the 48px minimum', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/');
    // The root font-size is 18px, so min-h-12 is 54px.
    expect(html).toContain('min-h-12');
    expect(html).toContain('min-w-12');
  });

  it('takes a class from the caller', async () => {
    const html = await renderAt(LanguageSwitcher, 'https://example.com/', {
      class: 'ml-2',
    });
    expect(html).toContain('ml-2');
  });
});
