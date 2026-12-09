import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Container from '../../src/components/ui/Container.astro';
import { containerSizes } from '../../src/components/ui/Container.variants';
import Section from '../../src/components/ui/Section.astro';
import { sectionSpacing, sectionTones } from '../../src/components/ui/Section.variants';

const render = async (
  Component: Parameters<AstroContainer['renderToString']>[0],
  props: Record<string, unknown> = {},
  slot = 'เนื้อหา',
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Component, { props, slots: { default: slot } });
};

describe('Container', () => {
  it('is a div at the default measure, with the same gutter everywhere', async () => {
    const html = await render(Container);

    expect(html).toContain('<div');
    expect(html).toContain('max-w-6xl');
    expect(html).toContain('px-4');
    expect(html).toContain('md:px-6');
  });

  it('renders every size', async () => {
    for (const size of containerSizes.keys) {
      expect(await render(Container, { size }), size).toContain(containerSizes(size));
    }
  });

  it('changes element with `as`', async () => {
    expect(await render(Container, { as: 'main' })).toContain('<main');
  });

  it('sets no background or text colour, so it works inside any tone', async () => {
    const html = await render(Container);

    expect(html).not.toMatch(/class="[^"]*\bbg-/);
    expect(html).not.toMatch(/class="[^"]*\btext-(ink|paper)\b/);
  });
});

describe('Section', () => {
  it('is paper and the large band by default', async () => {
    const html = await render(Section);

    expect(html).toContain('<section');
    expect(html).toContain('bg-paper');
    expect(html).toContain('py-16');
    expect(html).toContain('md:py-24');
  });

  it('owns a background for every tone', async () => {
    for (const tone of sectionTones.keys) {
      expect(await render(Section, { tone }), tone).toContain(sectionTones(tone));
    }
  });

  it('marks the two surfaces that carry their own text colour', async () => {
    expect(await render(Section, { tone: 'forest' })).toContain('on-dark');
    expect(await render(Section, { tone: 'yellow' })).toContain('on-yellow');
  });

  it('adds .on-dark for forest only, so the focus ring turns yellow there', async () => {
    expect(await render(Section, { tone: 'forest' })).toContain('on-dark');

    for (const tone of sectionTones.keys.filter((name) => name !== 'forest')) {
      expect(await render(Section, { tone }), tone).not.toContain('on-dark');
    }
  });

  it('renders every spacing', async () => {
    for (const spacing of sectionSpacing.keys) {
      expect(await render(Section, { spacing }), spacing).toContain(
        sectionSpacing(spacing),
      );
    }
  });

  it('names the landmark only when given a heading id', async () => {
    expect(await render(Section, { labelledBy: 'awards' })).toContain(
      'aria-labelledby="awards"',
    );
    expect(await render(Section)).not.toContain('aria-labelledby');
  });

  it('spreads extra attributes and merges the caller class last', async () => {
    const html = await render(Section, { id: 'hero', 'data-test': 'x', class: 'mt-0' });

    expect(html).toContain('id="hero"');
    expect(html).toContain('data-test="x"');
    expect(html).toMatch(/class="[^"]*mt-0"/);
  });
});

describe('Section, laid out with the heading to the side', () => {
  const sideHeading = async (): Promise<string> => {
    const container = await AstroContainer.create();
    return container.renderToString(Section, {
      props: { layout: 'side-heading' },
      slots: { heading: '<h2>ทีมของเรา</h2>', default: '<p>เนื้อหา</p>' },
    });
  };

  it('shows the heading and the content, in that order', async () => {
    const html = await sideHeading();

    expect(html).toContain('ทีมของเรา');
    expect(html).toContain('เนื้อหา');
    expect(html.indexOf('ทีมของเรา')).toBeLessThan(html.indexOf('เนื้อหา'));
  });

  /** A third and two thirds, and only from lg up. */
  it('splits the measure one to two, at lg and no sooner', async () => {
    const html = await sideHeading();

    expect(html).toContain('lg:grid-cols-3');
    expect(html).toContain('lg:col-span-1');
    expect(html).toContain('lg:col-span-2');
    expect(html).toContain('lg:items-start');
    // No unprefixed grid class: below lg there is no grid at all.
    expect(html.replace(/lg:grid/g, '')).not.toContain('grid');
  });

  it('brings its own Container, because the columns divide the measure', async () => {
    expect(await sideHeading()).toContain('max-w-6xl');
  });

  it('stays out of the way when the layout is the stacked default', async () => {
    const html = await render(Section);

    expect(html).not.toContain('lg:grid-cols-3');
    expect(html).not.toContain('max-w-6xl');
  });
});
