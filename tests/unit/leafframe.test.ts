import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import LeafFrame from '../../src/components/ui/LeafFrame.astro';
import {
  LEAF_MIDRIB,
  LEAF_OUTLINE,
  LEAF_OUTLINE_UNIT,
  toUnitSquare,
} from '../../src/components/ui/LeafFrame.shape';
import { leafSizes } from '../../src/components/ui/LeafFrame.variants';
import leaf from './fixtures/leaf.png';

const container = await AstroContainer.create();

const render = async (props: Record<string, unknown> = {}): Promise<string> =>
  container.renderToString(LeafFrame, { props });

describe('leaf shape', () => {
  it('normalises the outline to the 0..1 box a clipPath needs', () => {
    expect(LEAF_OUTLINE_UNIT).toBe(toUnitSquare(LEAF_OUTLINE));

    for (const value of LEAF_OUTLINE_UNIT.match(/-?\d+(\.\d+)?/g) ?? []) {
      expect(Number(value), value).toBeGreaterThanOrEqual(-0.05);
      expect(Number(value), value).toBeLessThanOrEqual(1.05);
    }
  });

  it('divides x by the width and y by the height, not both by one number', () => {
    expect(toUnitSquare('M50 60')).toBe('M0.5 0.5');
  });

  it('is asymmetric: the apex and the base are not mirror images', () => {
    const [apexX, apexY] = (LEAF_OUTLINE.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

    expect(apexX).toBeGreaterThan(50);
    expect(apexY).toBeLessThan(20);
  });

  it('runs the midrib from near the base to near the apex', () => {
    const points = (LEAF_MIDRIB.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const [, startY] = points;
    const endY = points.at(-1);

    expect(startY).toBeGreaterThan(100);
    expect(endY).toBeLessThan(20);
  });
});

describe('LeafFrame', () => {
  it('clips with a path of its own, referenced by a unique id', async () => {
    const first = await render();
    const second = await render();

    const idOf = (html: string): string => /id="(leaf-\d+)"/.exec(html)?.[1] ?? '';

    expect(idOf(first)).not.toBe('');
    expect(idOf(first)).not.toBe(idOf(second));
    expect(first).toContain(`clip-path: url(#${idOf(first)})`);
  });

  it('draws the midrib as a separate stroked path, not part of the silhouette', async () => {
    const html = await render();

    expect(html).toContain(LEAF_OUTLINE_UNIT);
    expect(html).toContain(LEAF_MIDRIB);
    expect(html).toContain('fill="none"');
    expect(html).toContain('pathLength="1"');
  });

  it('renders a forest leaf with a yellow midrib when there is no photo', async () => {
    const html = await render();

    expect(html).toContain('bg-forest');
    expect(html).toContain('midrib-on-fill');
    expect(html).not.toContain('<img');
  });

  it('hides the empty leaf from screen readers, since it says nothing', async () => {
    expect(await render()).toContain('aria-hidden="true"');
  });

  it('renders the photo with its alt text, and no fill behind it', async () => {
    const html = await render({ image: leaf, alt: 'จานใบไม้ที่ชุมชนบ้านซางผลิต' });

    expect(html).toContain('alt="จานใบไม้ที่ชุมชนบ้านซางผลิต"');
    expect(html).not.toContain('bg-forest');
    expect(html).not.toContain('midrib-on-fill');
  });

  it('loads the hero photo eagerly rather than lazily', async () => {
    expect(await render({ image: leaf, alt: 'x' })).toContain('loading="eager"');
  });

  it('renders every size, and never wider than its parent', async () => {
    for (const size of leafSizes.keys) {
      const html = await render({ size });
      expect(html, size).toContain(leafSizes(size));
      expect(html, size).toContain('max-w-full');
    }
  });

  it('keeps the box at the shape’s own 5:6 aspect, so the clip lines up', async () => {
    expect(await render()).toContain('aspect-5/6');
  });

  it('merges the caller class last and spreads extra attributes', async () => {
    const html = await render({ class: 'rotate-3', 'data-test': 'hero-leaf' });

    expect(html).toMatch(/class="[^"]*rotate-3"/);
    expect(html).toContain('data-test="hero-leaf"');
  });
});
