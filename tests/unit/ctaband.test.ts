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

  /**
   * The footer is forest too, so a forest band directly above it merged into
   * one dark block. The pale tone is 11.13:1 against it.
   */
  it('sits on the pale band when asked, with no dark-surface marker', async () => {
    const html = await render({ tone: 'yellow-soft' as const });
    // The band itself, not the forest fill the secondary button carries on it.
    const band = html.match(/<section [^>]*>/)?.[0] ?? '';

    expect(band).toContain('bg-yellow-soft');
    expect(band).not.toContain('bg-forest');
    expect(band).not.toContain('on-dark');
  });

  /**
   * Which buttons are legible is a fact about the band, not a choice for the
   * page: a yellow `primary` fill all but vanishes on the pale band, so that
   * tone uses the forest fill as its main action instead.
   */
  it('lets the tone choose the buttons, not the caller', async () => {
    const html = await render({ tone: 'yellow-soft' as const });
    const buttons = html.match(/<a [^>]*class="[^"]*"/g) ?? [];

    expect(buttons[0]).toContain(buttonVariants('secondary'));
    expect(buttons[1]).toContain(buttonVariants('ghost'));
    expect(html).not.toContain(buttonVariants('primary'));
    expect(html).not.toContain(buttonVariants('onDark'));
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
