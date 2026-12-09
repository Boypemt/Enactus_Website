import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import LeafFrame from '../../src/components/ui/LeafFrame.astro';
import {
  LEAF_BASE,
  LEAF_MASK_IMAGE,
  LEAF_MIDRIB,
  LEAF_OUTLINE,
  LEAF_STEM,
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

/** Index a list loudly: a missing entry means the path changed shape. */
const nth = <T>(items: readonly T[], index: number): T => {
  const item = items.at(index);
  if (item === undefined)
    throw new Error(`no entry ${index} in a list of ${items.length}`);
  return item;
};

type Cubic = readonly [Point, Point, Point, Point];

/** The path's cubics, each as start, two controls, end. */
const cubicsOf = (path: string): Cubic[] => {
  const pts = pointsOf(path);
  const segs: Cubic[] = [];
  for (let i = 1; i + 2 < pts.length + 1; i += 3) {
    segs.push([nth(pts, i - 1), nth(pts, i), nth(pts, i + 1), nth(pts, i + 2)] as const);
  }
  return segs;
};

const blend = (
  s: Cubic,
  f: (a: number, b: number, c: number, d: number) => number,
): Point =>
  [f(s[0][0], s[1][0], s[2][0], s[3][0]), f(s[0][1], s[1][1], s[2][1], s[3][1])] as const;

const pointAt = (s: Cubic, t: number): Point => {
  const m = 1 - t;
  return blend(
    s,
    (a, b, c, d) => m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d,
  );
};
const slopeAt = (s: Cubic, t: number): Point => {
  const m = 1 - t;
  return blend(
    s,
    (a, b, c, d) => 3 * m * m * (b - a) + 6 * m * t * (c - b) + 3 * t * t * (d - c),
  );
};
const bendAt = (s: Cubic, t: number): Point => {
  const m = 1 - t;
  return blend(s, (a, b, c, d) => 6 * m * (c - 2 * b + a) + 6 * t * (d - 2 * c + b));
};

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]] as const;
const cross = (a: Point, b: Point): number => a[0] * b[1] - a[1] * b[0];
const hypot = (a: Point): number => Math.hypot(a[0], a[1]);
/** Signed curvature at a point on a cubic. */
const curvatureAt = (s: Cubic, t: number): number => {
  const d = slopeAt(s, t);
  const dd = bendAt(s, t);
  const speed = hypot(d);
  return speed < 1e-9 ? 0 : cross(d, dd) / speed ** 3;
};

/** Every join of a closed path: where it is, and the tangents either side. */
const joinsOf = (
  path: string,
): { index: number; at: Point; incoming: Point; outgoing: Point }[] => {
  const segs = cubicsOf(path);
  return segs.map((seg, i) => {
    const next = segs[(i + 1) % segs.length] as Cubic;
    return {
      index: i,
      at: seg[3],
      incoming: slopeAt(seg, 1),
      outgoing: slopeAt(next, 0),
    };
  });
};

/** The one corner. */
const apexOf = (
  path: string,
): { index: number; at: Point; incoming: Point; outgoing: Point } => {
  const corner = joinsOf(path).find((j) => turnAt(j.incoming, j.outgoing) > 1);
  if (corner === undefined) throw new Error('the outline has no corner at all');
  return corner;
};

/** The turn at a join, in degrees: 0 is tangent-continuous, more is a corner. */
const turnAt = (incoming: Point, outgoing: Point): number =>
  Math.abs(
    (Math.asin(cross(incoming, outgoing) / (hypot(incoming) * hypot(outgoing))) * 180) /
      Math.PI,
  );

describe('leaf shape', () => {
  it('publishes the blade as a mask image that carries the same path', () => {
    expect(LEAF_MASK_IMAGE.startsWith('url("data:image/svg+xml,')).toBe(true);

    const decoded = decodeURIComponent(LEAF_MASK_IMAGE);

    expect(decoded).toContain(LEAF_OUTLINE);
    expect(decoded).toContain('preserveAspectRatio="none"');
    // an unencoded # would end the URL and lose the rest of the document
    expect(LEAF_MASK_IMAGE).not.toContain('#');
  });

  it('is a closed path of cubics that starts and ends at the base', () => {
    const segs = cubicsOf(LEAF_OUTLINE);

    expect(segs).toHaveLength(14);
    expect(nth(segs, -1)[3]).toEqual(nth(segs, 0)[0]);
    expect(LEAF_OUTLINE.startsWith(`M${LEAF_BASE} `)).toBe(true);
  });

  it('has exactly one corner, and it is the apex', () => {
    const turns = joinsOf(LEAF_OUTLINE).map((j) => ({
      at: j.at,
      turn: turnAt(j.incoming, j.outgoing),
    }));
    const corners = turns.filter((j) => j.turn > 1);

    expect(corners).toHaveLength(1);
    expect(nth(corners, 0).at[1]).toBeLessThan(10); // the apex is topmost
    for (const smooth of turns.filter((j) => j.turn <= 1)) {
      expect(smooth.turn, JSON.stringify(smooth.at)).toBeLessThan(0.3);
    }
  });

  it('comes to a point at the apex: the two margins meet at under 40°', () => {
    const corner = apexOf(LEAF_OUTLINE);
    const a = corner.incoming;
    const b = corner.outgoing;
    // the incoming direction reversed, against the outgoing one
    const degrees =
      (Math.acos((-a[0] * b[0] - a[1] * b[1]) / (hypot(a) * hypot(b))) * 180) / Math.PI;

    expect(degrees).toBeGreaterThan(20);
    expect(degrees).toBeLessThan(40);
  });

  it('changes curvature gradually, so neither shoulder reads as a knuckle', () => {
    const segs = cubicsOf(LEAF_OUTLINE);
    let sharpest = 0;
    for (const seg of segs) {
      for (let i = 0; i <= 40; i++) {
        sharpest = Math.max(sharpest, Math.abs(curvatureAt(seg, i / 40)));
      }
    }

    const apex = apexOf(LEAF_OUTLINE).index;
    const jumps = segs.map((seg, i) => ({
      join: i,
      jump:
        Math.abs(curvatureAt(seg, 1) - curvatureAt(nth(segs, (i + 1) % segs.length), 0)) /
        sharpest,
    }));

    for (const j of jumps.filter((x) => x.join !== apex)) {
      // the version before this one jumped 83% at the right shoulder
      expect(j.jump, `join ${j.join}`).toBeLessThan(0.08);
    }
  });

  it('is asymmetric: the two margins are not mirror images', () => {
    const segs = cubicsOf(LEAF_OUTLINE);
    const base = nth(segs, 0)[0];
    const axis = sub(apexOf(LEAF_OUTLINE).at, base);
    const across: number[] = [];
    for (const seg of segs) {
      for (let i = 0; i <= 40; i++) {
        across.push(cross(axis, sub(pointAt(seg, i / 40), base)) / hypot(axis));
      }
    }
    const sides = [Math.max(...across), -Math.min(...across)].sort((a, b) => b - a);
    const wide = nth(sides, 0);
    const narrow = nth(sides, 1);

    expect(narrow).toBeGreaterThan(20); // it is a blade, not a sliver
    expect(wide - narrow).toBeGreaterThan(3);
  });

  it('runs the midrib from the base to just short of the apex', () => {
    expect(LEAF_MIDRIB.startsWith(`M${LEAF_BASE} `)).toBe(true);

    const pts = pointsOf(LEAF_MIDRIB);
    const apex = apexOf(LEAF_OUTLINE).at;
    const gap = hypot(sub(nth(pts, -1), apex));

    expect(gap).toBeGreaterThan(3); // stops short, so the point stays clean
    expect(gap).toBeLessThan(15);
  });

  it('ends the stem where the midrib starts, on the same line', () => {
    const stem = pointsOf(LEAF_STEM);
    const rib = pointsOf(LEAF_MIDRIB);
    const base = nth(rib, 0);

    expect(nth(stem, -1)).toEqual(base);
    // collinear at the join, so stem and midrib read as one line
    expect(turnAt(sub(base, nth(stem, -2)), sub(nth(rib, 1), base))).toBeLessThan(0.2);
  });

  it('reaches past the blade, which is what makes it read as a leaf', () => {
    const tip = nth(pointsOf(LEAF_STEM), 0);
    const lowestBladePoint = Math.max(...pointsOf(LEAF_OUTLINE).map((p) => p[1]));

    expect(tip[1]).toBeGreaterThan(lowestBladePoint + 8);
    expect(tip[1]).toBeLessThan(120); // still inside the viewBox
  });
});

describe('LeafFrame', () => {
  it('draws the empty blade as a filled path, so its edge is anti-aliased', async () => {
    const html = await render();

    expect(html).toMatch(/<path class="blade" d="M30 100/);
    expect(html).not.toContain('clip-path');
    expect(html).not.toContain('mask-image');
  });

  it('draws midrib and stem as stroked paths, not part of the silhouette', async () => {
    const html = await render();

    expect(html).toContain(LEAF_MIDRIB);
    expect(html).toContain(LEAF_STEM);
    expect(html).toContain('fill="none"');
    expect(html).toContain('pathLength="1"');
  });

  it('leaves the stem outside the masked box, so it can reach past the leaf', async () => {
    const html = await render({ image: leaf, alt: 'x' });
    const masked = html.indexOf('--leaf-mask');
    const stem = html.indexOf(LEAF_STEM);

    expect(masked).toBeGreaterThan(-1);
    expect(stem).toBeGreaterThan(masked);
    expect(html.slice(masked, stem)).toContain('</div>');
  });

  it('renders a forest leaf with a yellow midrib when there is no photo', async () => {
    const html = await render();

    expect(html).toContain('class="blade"');
    expect(html).toContain('midrib-on-fill');
    expect(html).not.toContain('<img');
  });

  it('hides the empty leaf from screen readers, since it says nothing', async () => {
    expect(await render()).toContain('aria-hidden="true"');
  });

  /**
   * On a dark band the default pairing inverts: forest would vanish into the
   * band, so the blade and the stem go pale and the midrib takes the dark
   * colour. Both directions measure 11.13:1.
   */
  it('inverts the empty leaf on a dark surface, stem included', async () => {
    const html = await render({ surface: 'dark' });

    expect(html).toContain('blade-on-dark');
    expect(html).toContain('stem-on-dark');
    expect(html).toContain('midrib-on-fill-dark');
  });

  it('leaves the light surface alone, which is the default', async () => {
    for (const html of [await render(), await render({ surface: 'light' })]) {
      expect(html).not.toContain('-on-dark');
      expect(html).toContain('class="blade"');
    }
  });

  /** A photo brings its own colours; only the stem is still on the band. */
  it('pales only the stem on a dark surface when there is a photo', async () => {
    const html = await render({ image: leaf, alt: 'x', surface: 'dark' });

    expect(html).toContain('stem-on-dark');
    expect(html).not.toContain('blade-on-dark');
    expect(html).not.toContain('midrib-on-fill-dark');
  });

  it('renders the photo with its alt text, and no fill behind it', async () => {
    const html = await render({ image: leaf, alt: 'จานใบไม้ที่ชุมชนบ้านซางผลิต' });

    expect(html).toContain('alt="จานใบไม้ที่ชุมชนบ้านซางผลิต"');
    expect(html).toContain('--leaf-mask');
    expect(html).not.toContain('class="blade"');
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
