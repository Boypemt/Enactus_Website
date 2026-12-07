import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import { buttonVariants } from '../../src/components/ui/Button.variants';
import CtaBand from '../../src/components/ui/CtaBand.astro';

const container = await AstroContainer.create();

const props = {
  title: 'อยากทำงานกับเรา?',
  body: 'ชุมชน นักศึกษา และองค์กรที่สนใจ ติดต่อทีมได้โดยตรง',
  actions: [
    { label: 'ติดต่อเรา', href: '/contact' },
    { label: 'ร่วมทีม', href: '/join' },
  ],
};

const render = async (overrides: Record<string, unknown> = {}): Promise<string> =>
  container.renderToString(CtaBand, { props: { ...props, ...overrides } });

describe('CtaBand', () => {
  it('sits on forest, with the dark focus ring switched on', async () => {
    const html = await render();

    expect(html).toContain('bg-forest');
    expect(html).toContain('on-dark');
  });

  it('renders the title, the body and every action', async () => {
    const html = await render();

    expect(html).toContain('อยากทำงานกับเรา?');
    expect(html).toContain(props.body);
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/join"');
  });

  it('makes the first action primary and the rest onDark', async () => {
    const html = await render();
    const buttons = html.match(/<a [^>]*class="[^"]*"/g) ?? [];

    expect(buttons[0]).toContain(buttonVariants('primary'));
    expect(buttons[1]).toContain(buttonVariants('onDark'));
  });

  it('lets an action pick its own variant', async () => {
    const html = await render({
      actions: [{ label: 'ร่วมทีม', href: '/join', variant: 'onDark' as const }],
    });

    expect(html).toContain(buttonVariants('onDark'));
    expect(html).not.toContain(buttonVariants('primary'));
  });

  it('names the landmark with its own heading', async () => {
    const html = await render({ id: 'join-cta' });

    expect(html).toContain('aria-labelledby="join-cta-title"');
    expect(html).toContain('id="join-cta-title"');
  });

  it('renders the band but no button row when there are no actions', async () => {
    const html = await render({ actions: [] });

    expect(html).toContain('อยากทำงานกับเรา?');
    expect(html).not.toContain('<a ');
  });

  it('renders no lead when there is no body', async () => {
    expect(await render({ body: undefined })).not.toMatch(/<p class="[^"]*text-lead/);
  });
});
