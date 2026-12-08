import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import TextLink from '../../src/components/ui/TextLink.astro';

const render = async (
  props: Record<string, unknown>,
  label = 'ข่าว มช.',
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(TextLink, { props, slots: { default: label } });
};

describe('TextLink', () => {
  it('is underlined, so colour is never the only signal', async () => {
    const html = await render({ href: '/about' });

    expect(html).toContain('underline');
    expect(html).toContain('underline-offset-4');
  });

  it('sets no colour of its own, leaving global.css to pick one per tone', async () => {
    const html = await render({ href: '/about' });

    expect(html).not.toMatch(/class="[^"]*text-(leaf|forest|ink)/);
  });

  it('opens an external link in a new tab and says so', async () => {
    const html = await render({ href: 'https://enactus.org/', external: true });

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain('lucide-external-link');
    expect(html).toContain('(เปิดหน้าต่างใหม่)');
  });

  it('leaves an internal link alone', async () => {
    const html = await render({ href: '/about' });

    expect(html).not.toContain('target=');
    expect(html).not.toContain('lucide-external-link');
  });

  it('renders its slot and merges the caller class last', async () => {
    const html = await render({ href: '/about', class: 'font-semibold' }, 'เกี่ยวกับเรา');

    expect(html).toContain('เกี่ยวกับเรา');
    expect(html).toMatch(/class="[^"]*font-semibold"/);
  });

  it('spreads extra attributes onto the anchor', async () => {
    expect(await render({ href: '/about', hreflang: 'th' })).toContain('hreflang="th"');
  });
});
