import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import LeafFrame from '../../src/components/ui/LeafFrame.astro';
import {
  LEAF_BASE,
  LEAF_MIDRIB,
  LEAF_OUTLINE,
  LEAF_OUTLINE_UNIT,
  LEAF_STEM,
  toUnitSquare,
} from '../../src/components/ui/LeafFrame.shape';
import { leafSizes } from '../../src/components/ui/LeafFrame.variants';
import leaf from './fixtures/leaf.png';

const container = await AstroContainer.create();

const render = async (props: Record<string, unknown> = {}): Promise<string> =>
  container.renderToString(LeafFrame, { props });

type Point = readonly [number, number];

/** Every point of a path of cubics, in order: start, then control-control-end. */
const pointsOf = (path: string): Point[] => {
  const n = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const pts: Point[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i] ?? 0, n[i + 1] ?? 0] as const);
  return pts;
};

/** Index into a path's points, loudly: a missing one means the path changed shape. */
const at = (pts: Point[], index: number): Point => {
  const point = pts.at(index);
  if (point === undefined)
    throw new Error(`no point ${index} in a path of ${pts.length}`);
  return point;
};

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]] as const;
const cross = (a: Point, b: Point): number => a[0] * b[1] - a[1] * b[0];
const hypot = (a: Point): number => Math.hypot(a[0], a[1]);
/** The turn at a join, in degrees: 0 is tangent-continuous, more is a corner. */
const turnAt = (incoming: Point, outgoing: Point): number =>
  Math.abs(
    (Math.asin(cross(incoming, outgoing) / (hypot(incoming) * hypot(outgoing))) * 180) /
      Math.PI,
  );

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

  it('is four cubics that close back on the base', () => {
    const pts = pointsOf(LEAF_OUTLINE);

    expect(pts).toHaveLength(13);
    expect(pts.at(-1)).toEqual(pts[0]);
    expect(LEAF_OUTLINE.startsWith(`M${LEAF_BASE} `)).toBe(true);
  });

  it('has exactly one corner, and it is the apex', () => {
    const pts = pointsOf(LEAF_OUTLINE);
    // Each join is an on-curve point: the control before it, and after it.
    const joins = [3, 6, 9].map((i) => ({
      at: at(pts, i),
      turn: turnAt(sub(at(pts, i), at(pts, i - 1)), sub(at(pts, i + 1), at(pts, i))),
    }));
    // ...and the closing join back at the base.
    joins.push({
      at: at(pts, 0),
      turn: turnAt(sub(at(pts, 0), at(pts, -2)), sub(at(pts, 1), at(pts, 0))),
    });

    const corners = joins.filter((j) => j.turn > 1);

    expect(corners).toHaveLength(1);
    expect(
      at(
        corners.map((c) => c.at),
        0,
      )[1],
    ).toBeLessThan(10); // the apex is the topmost point
    for (const smooth of joins.filter((j) => j.turn <= 1)) {
      expect(smooth.turn, JSON.stringify(smooth.at)).toBeLessThan(0.2);
    }
  });

  it('comes to a point at the apex: the two margins meet at under 40°', () => {
    const pts = pointsOf(LEAF_OUTLINE);
    const apex = at(pts, 6);
    const a = sub(at(pts, 5), apex);
    const b = sub(at(pts, 7), apex);
    const degrees =
      (Math.acos((a[0] * b[0] + a[1] * b[1]) / (hypot(a) * hypot(b))) * 180) / Math.PI;

    expect(degrees).toBeGreaterThan(20);
    expect(degrees).toBeLessThan(40);
  });

  it('is asymmetric: the two margins are not mirror images', () => {
    const pts = pointsOf(LEAF_OUTLINE);
    const base = at(pts, 0);
    const apex = at(pts, 6);
    const axis = sub(apex, base);
    const across = (p: Point): number => cross(axis, sub(p, base)) / hypot(axis);

    // the shoulders: the on-curve point in the middle of each margin
    expect(Math.abs(across(at(pts, 3)))).toBeGreaterThan(
      Math.abs(across(at(pts, 9))) + 3,
    );
  });

  it('runs the midrib from the base to just short of the apex', () => {
    expect(LEAF_MIDRIB.startsWith(`M${LEAF_BASE} `)).toBe(true);

    const pts = pointsOf(LEAF_MIDRIB);
    const apex = at(pointsOf(LEAF_OUTLINE), 6);
    const gap = hypot(sub(at(pts, -1), apex));

    expect(gap).toBeGreaterThan(3); // stops short, so the point stays clean
    expect(gap).toBeLessThan(15);
  });

  it('ends the stem where the midrib starts, on the same line', () => {
    const stem = pointsOf(LEAF_STEM);
    const rib = pointsOf(LEAF_MIDRIB);
    const base = at(rib, 0);

    expect(at(stem, -1)).toEqual(base);
    // collinear at the join, so stem and midrib read as one line
    expect(turnAt(sub(base, at(stem, -2)), sub(at(rib, 1), base))).toBeLessThan(0.2);
  });

  it('reaches past the blade, which is what makes it read as a leaf', () => {
    const tip = at(pointsOf(LEAF_STEM), 0);
    const lowestBladePoint = Math.max(...pointsOf(LEAF_OUTLINE).map((p) => p[1]));

    expect(tip[1]).toBeGreaterThan(lowestBladePoint + 8);
    expect(tip[1]).toBeLessThan(120); // still inside the viewBox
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

  it('draws midrib and stem as stroked paths, not part of the silhouette', async () => {
    const html = await render();

    expect(html).toContain(LEAF_OUTLINE_UNIT);
    expect(html).toContain(LEAF_MIDRIB);
    expect(html).toContain(LEAF_STEM);
    expect(html).toContain('fill="none"');
    expect(html).toContain('pathLength="1"');
  });

  it('puts the stem outside the clipped box, so it can reach past the leaf', async () => {
    const html = await render();
    const clipped = html.indexOf('clip-path: url(');
    const stem = html.indexOf(LEAF_STEM);

    expect(stem).toBeGreaterThan(clipped);
    expect(html.slice(clipped, stem)).toContain('</div>');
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
  });

  it('lightens the midrib over a photo, so it is a highlight and not a scratch', async () => {
    const html = await render({ image: leaf, alt: 'x' });

    // no yellow-on-forest treatment; the stylesheet's default is paper at 70%
    expect(html).not.toContain('midrib-on-fill');
    expect(html).toMatch(/class="midrib draw"/);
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
