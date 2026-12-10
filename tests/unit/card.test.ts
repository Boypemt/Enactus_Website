import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Card from '../../src/components/ui/Card.astro';
import { cardBody, cardSizes, cardTones } from '../../src/components/ui/Card.variants';

const container = await AstroContainer.create();

const render = async (
  props: Record<string, unknown> = {},
  slots: Record<string, string> = { default: '<p>เปลี่ยนใบไม้แห้งให้เป็นจาน</p>' },
): Promise<string> => container.renderToString(Card, { props, slots });

describe('Card', () => {
  it('renders an article with the line border and no shadow', async () => {
    const html = await render();

    expect(html).toContain('<article');
    expect(html).toContain('border-line');
    expect(html).toContain('rounded-media');
    expect(html).not.toContain('shadow');
  });

  it('renders every tone', async () => {
    for (const tone of cardTones.keys) {
      expect(await render({ tone }), tone).toContain(cardTones(tone));
    }
  });

  it('renders its slot', async () => {
    expect(await render()).toContain('เปลี่ยนใบไม้แห้งให้เป็นจาน');
  });

  it('renders the media slot only when one is given', async () => {
    const withMedia = await render(
      {},
      { default: '<p>x</p>', media: '<img alt="จาน" src="/a.jpg">' },
    );

    expect(withMedia).toContain('<img');
    expect(await render()).not.toContain('<img');
  });
});

describe('Card — sizes', () => {
  it('stacks by default, at both sizes, because a phone has one column', async () => {
    for (const size of cardSizes.keys) {
      expect(await render({ size }), String(size)).toContain('flex-col');
    }
  });

  it('puts the media beside the text from md up, only at the feature size', async () => {
    const feature = await render(
      { size: 'feature' },
      { default: '<p>x</p>', media: '<img alt="จาน" src="/a.jpg">' },
    );
    const plain = await render(
      {},
      { default: '<p>x</p>', media: '<img alt="จาน" src="/a.jpg">' },
    );

    // lg, not md: a 50/50 split at 768px leaves the text too little room
    // (DESIGN_SYSTEM.md → multi-column layouts start at lg).
    expect(feature).toContain('lg:flex-row');
    expect(feature).toContain('lg:w-1/2');
    expect(plain).not.toContain('lg:flex-row');
    expect(plain).not.toContain('lg:w-1/2');
  });

  it('gives the feature card more room around its text', async () => {
    expect(await render({ size: 'feature' })).toContain(cardBody('feature'));
    expect(await render()).toContain('p-5');
  });

  it('is the default size when none is asked for', async () => {
    expect(await render()).toBe(await render({ size: 'default' }));
  });
});

describe('Card — stretched link', () => {
  it('covers the whole card from a single link, so there is one tab stop', async () => {
    const html = await render({ href: '/projects/whywaste', title: 'CMU WhyWaste' });

    expect(html).toContain('after:absolute');
    expect(html).toContain('after:inset-0');
    expect(html).toContain('relative');
    expect(html.match(/<a /g) ?? []).toHaveLength(1);
  });

  it('names the link with the title rather than duplicating it in sr-only text', async () => {
    const html = await render({ href: '/projects/whywaste', title: 'CMU WhyWaste' });

    expect(html).toMatch(/<a[^>]*>CMU WhyWaste<\/a>/);
    expect(html).not.toContain('sr-only');
  });

  it('draws the ring on the card, not around the title text', async () => {
    const html = await render({ href: '/p', title: 'โครงการ' });

    expect(html).toContain('has-focus-visible:outline-3');
    expect(html).toContain('focus-visible:outline-none');
  });

  it('renders a title without a link when there is no href', async () => {
    const html = await render({ title: 'Enactus คืออะไร' });

    expect(html).toContain('Enactus คืออะไร');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('hover:border-leaf');
  });

  it('puts the title at level 3 by default and takes another level', async () => {
    expect(await render({ title: 'โครงการ' })).toContain('<h3');
    expect(await render({ title: 'โครงการ', titleLevel: 2 })).toContain('<h2');
  });

  it('opens an external card link in a new tab', async () => {
    const html = await render({
      href: 'https://www.cmubs.cmu.ac.th/blog/2025/07/14/14072025/',
      title: 'ข่าว CMUBS',
      external: true,
    });

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
  });

  it('spreads extra attributes and merges the caller class last', async () => {
    const html = await render({ 'data-test': 'card', class: 'mt-4' });

    expect(html).toContain('data-test="card"');
    expect(html).toMatch(/class="[^"]*mt-4"/);
  });
});
