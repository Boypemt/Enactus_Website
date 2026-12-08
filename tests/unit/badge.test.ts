import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Badge from '../../src/components/ui/Badge.astro';
import { badgeTones } from '../../src/components/ui/Badge.variants';

const container = await AstroContainer.create();

const render = async (
  props: Record<string, unknown> = {},
  slot = 'Platinum',
): Promise<string> =>
  container.renderToString(Badge, { props, slots: { default: slot } });

describe('Badge', () => {
  it('renders a span with its text', async () => {
    const html = await render();

    expect(html).toContain('<span');
    expect(html).toContain('Platinum');
  });

  it('is neutral by default', async () => {
    expect(await render()).toContain(badgeTones('neutral'));
  });

  it('renders every tone, and each sets a background and a text colour', async () => {
    for (const tone of badgeTones.keys) {
      const html = await render({ tone });
      expect(html, tone).toContain(badgeTones(tone));
      expect(html, tone).toMatch(/\bbg-/);
      expect(html, tone).toMatch(/\btext-(ink|paper)\b/);
    }
  });

  it('merges the caller class last and spreads extra attributes', async () => {
    const html = await render({ class: 'ml-2', 'data-test': 'year' });

    expect(html).toMatch(/class="[^"]*ml-2"/);
    expect(html).toContain('data-test="year"');
  });
});
