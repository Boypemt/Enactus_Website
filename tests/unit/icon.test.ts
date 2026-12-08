import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Icon from '../../src/components/ui/Icon.astro';
import { iconNames } from '../../src/components/ui/icons';

const render = async (props: Record<string, unknown>): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Icon, { props });
};

describe('Icon', () => {
  it('is decorative by default, so it is not announced twice beside its label', async () => {
    const html = await render({ name: 'external-link' });

    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('role="img"');
    expect(html).not.toContain('aria-label');
  });

  it('becomes meaningful when given a label', async () => {
    const html = await render({ name: 'external-link', label: 'เปิดหน้าต่างใหม่' });

    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="เปิดหน้าต่างใหม่"');
    expect(html).not.toContain('aria-hidden');
  });

  it('defaults to 20px and takes a size', async () => {
    expect(await render({ name: 'check' })).toContain('width="20"');
    expect(await render({ name: 'check', size: 32 })).toContain('width="32"');
  });

  it('merges the caller class after its own', async () => {
    const html = await render({ name: 'check', class: 'text-leaf' });

    expect(html).toMatch(/class="[^"]*shrink-0[^"]*text-leaf"/);
  });

  it('renders every name in the registry', async () => {
    for (const name of iconNames) {
      expect(await render({ name })).toContain('<svg');
    }
  });
});
