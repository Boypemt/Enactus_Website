import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import SmartImage from '../../src/components/ui/SmartImage.astro';
import { imageRatios } from '../../src/components/ui/SmartImage.variants';
import leaf from './fixtures/leaf.png';

const container = await AstroContainer.create();

const render = async (props: Record<string, unknown>): Promise<string> =>
  container.renderToString(SmartImage, { props });

describe('SmartImage', () => {
  it('renders nothing at all when there is no src', async () => {
    const html = await render({ src: undefined, alt: 'จานใบไม้' });

    expect(html.trim()).toBe('');
  });

  it('renders nothing even with a ratio and priority set', async () => {
    const html = await render({ alt: 'จานใบไม้', ratio: 'square', priority: true });

    expect(html).not.toContain('<img');
    expect(html).not.toContain('<picture');
  });

  it('offers avif and webp before the original', async () => {
    const html = await render({ src: leaf, alt: 'จานใบไม้' });

    expect(html).toContain('<picture');
    expect(html).toContain('image/avif');
    expect(html).toContain('image/webp');
  });

  it('carries the alt text through', async () => {
    expect(await render({ src: leaf, alt: 'จานใบไม้ที่ชุมชนบ้านซางผลิต' })).toContain(
      'alt="จานใบไม้ที่ชุมชนบ้านซางผลิต"',
    );
  });

  it('is lazy by default and eager only when asked', async () => {
    expect(await render({ src: leaf, alt: 'x' })).toContain('loading="lazy"');

    const eager = await render({ src: leaf, alt: 'x', priority: true });
    expect(eager).toContain('loading="eager"');
    expect(eager).toContain('fetchpriority="high"');
  });

  it('crops to a fixed ratio when given one, and keeps its own otherwise', async () => {
    const square = await render({ src: leaf, alt: 'x', ratio: 'square' });
    expect(square).toContain(imageRatios('square'));
    expect(square).toContain('object-cover');

    expect(await render({ src: leaf, alt: 'x' })).not.toContain('object-cover');
  });

  it('merges the caller class onto the img', async () => {
    const html = await render({ src: leaf, alt: 'x', class: 'rounded-media' });

    expect(html).toMatch(/<img[^>]*class="[^"]*rounded-media"/);
  });
});
