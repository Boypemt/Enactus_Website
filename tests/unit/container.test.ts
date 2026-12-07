import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import Greeting from './fixtures/Greeting.astro';

describe('Astro Container API', () => {
  it('renders a component to a string with its props', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Greeting, {
      props: { name: 'Enactus CMU' },
    });

    expect(html).toContain('Enactus CMU');
    expect(html).toContain('class="greeting"');
  });

  it('passes the page language through to the markup', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Greeting, {
      props: { name: 'Enactus CMU', lang: 'en' },
    });

    expect(html).toContain('lang="en"');
  });
});
