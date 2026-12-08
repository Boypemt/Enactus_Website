/**
 * The leaf: a blade, a midrib and a petiole, drawn once and reused as a clip
 * path for a photo and as the outline of the empty leaf.
 *
 * All three are written on a 100 x 120 grid, which is the shape's natural
 * aspect (5:6). OUTLINE is also published normalised to 0..1, because an
 * objectBoundingBox clipPath takes fractions of the element it clips, which is
 * what lets one path fit a leaf of any size.
 *
 * How the outline is built, and why it is written as these numbers:
 *
 * - Each margin is **two cubics meeting at the shoulder** — the widest point,
 *   where the tangent is parallel to the leaf's axis. That is what lets the
 *   blade be broad in the middle, taper smoothly into the base and still come
 *   to a point. One cubic per margin cannot do all three, and the first draft,
 *   which tried, had a visible corner on the upper-left edge.
 * - **Every join is tangent-continuous except the apex.** At the base both
 *   margins leave along one shared direction, and at each shoulder both
 *   segments are parallel to the axis. The apex is the one corner, and it is
 *   deliberate: measured, the two margins meet there at 33.1°.
 *   `tests/unit/leafframe.test.ts` checks both facts against these strings, so
 *   a careless edit to a control point fails the suite.
 * - The margins are **not mirror images**: the lower-right one is 33 units
 *   wide and peaks at 42% of the way up, the upper-left one 29 units at 36%.
 *   The asymmetry is what keeps it organic rather than an almond.
 * - A margin that runs from a shoulder to a drawn-out tip has to carry one
 *   inflection — the slope steepens away from the shoulder, then flattens into
 *   the point. Real leaves do this too. What matters is its depth: measured,
 *   the outline dips 2.2 units inside its own convex hull — a tenth of the
 *   blade's half-width — which reads as a leaf. The draft before this one
 *   dipped far deeper and read as a comma.
 *
 * The blade spans x 13.6..77.9 and y 5..100.8: it stops short of the bottom
 * so the petiole has room below it, and the petiole ends at y 115.4, inside
 * the viewBox, because an SVG clips to its own viewport.
 */
export const LEAF_VIEWBOX_WIDTH = 100;
export const LEAF_VIEWBOX_HEIGHT = 120;
export const LEAF_VIEWBOX = `0 0 ${LEAF_VIEWBOX_WIDTH} ${LEAF_VIEWBOX_HEIGHT}`;

/** Where the blade meets the petiole: the start of the midrib and the end of the stem. */
export const LEAF_BASE = '30 100';

/** The silhouette. Apex at top right, base at bottom left, one corner only. */
export const LEAF_OUTLINE =
  `M${LEAF_BASE} C53.37 91.88 70.01 90.01 77.21 72.91 C81.21 63.41 66.78 30.49 70 5` +
  ' C54.09 23.8 21.67 45.05 17.67 54.55 C11.19 69.94 10.53 106.76 30 100 Z';

/**
 * The midrib: a gentle curve up the blade's centre line, from the base to 8%
 * short of the apex, bowing a little toward the broader margin — which is
 * where the centre line of an asymmetric blade actually sits.
 */
export const LEAF_MIDRIB = `M${LEAF_BASE} C47.58 67.14 56.76 44.16 66.8 12.6`;

/**
 * The petiole, drawn from its tip up to the base so that stem and midrib draw
 * as one line. It leaves the blade along the midrib's own tangent, so the two
 * are collinear at the join, then curls away. It is drawn **outside** the clip
 * and reaches 15 units past the base: a leaf without a stem reads as an
 * almond, and this is the part that fixes that.
 */
export const LEAF_STEM = `M21.36 115.37 C22.56 107.58 25.45 108.5 ${LEAF_BASE}`;

/**
 * Stroke widths in grid units, so they scale with the leaf. The midrib at 0.9
 * is 3.2px on the 360px leaf and 4.3px on the 480px one; the stem is thicker
 * because a petiole that matches the midrib exactly looks like a slip of the
 * pen rather than a stem. `non-scaling-stroke` would pin them to exact pixels,
 * but it also makes the browser read `stroke-dasharray` in screen pixels,
 * which turns the draw-on animation into a dotted line.
 */
export const LEAF_MIDRIB_WIDTH = 0.9;
export const LEAF_STEM_WIDTH = 1.3;

/**
 * Turn a path written on the 100 x 120 grid into one on the 0..1 grid that an
 * objectBoundingBox clipPath needs. Numbers are rounded to 4 places, which is
 * finer than a pixel at any size we render.
 */
export function toUnitSquare(path: string): string {
  let axis = 0;
  return path.replace(/-?\d+(?:\.\d+)?/g, (raw) => {
    const divisor = axis++ % 2 === 0 ? LEAF_VIEWBOX_WIDTH : LEAF_VIEWBOX_HEIGHT;
    return String(Number((Number(raw) / divisor).toFixed(4)));
  });
}

export const LEAF_OUTLINE_UNIT = toUnitSquare(LEAF_OUTLINE);

/** Ids have to be unique on a page; a counter keeps the built HTML stable. */
let counter = 0;
export function nextLeafId(): string {
  counter += 1;
  return `leaf-${counter}`;
}
