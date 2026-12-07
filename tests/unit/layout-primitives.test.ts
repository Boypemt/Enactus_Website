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
