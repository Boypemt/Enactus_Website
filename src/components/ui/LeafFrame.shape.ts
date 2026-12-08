/**
 * The leaf: a blade, a midrib and a petiole, written on a 100 x 120 grid,
 * which is the shape's natural aspect (5:6).
 *
 * How the outline is built, and why it is written as these numbers:
 *
 * - It is an **offset curve**, not hand-placed control points. A centre line
 *   runs from base to apex, and the margins are that line displaced by a width
 *   that varies along it:  P(t) = C(t) ± w(t) N(t).  Curvature then varies as
 *   smoothly as C and w do, instead of being whatever a few hand-placed cubics
 *   happen to produce.
 * - The width profile is  w = sqrt(t) · (1 − t) · h(t).  The `sqrt` at the base
 *   is exactly a parabola's vertex, so the base turns smoothly instead of
 *   coming to a point; the `(1 − t)` makes each margin meet the axis at a
 *   finite angle, which is the sharp tip; `h`, a cubic in t, places the widest
 *   point without disturbing either end. Both margins share the same leading
 *   coefficient at the base, which is what makes their curvature match there.
 * - The curve is then written out as 14 cubics, each within **0.05 units** of
 *   the true offset curve — a fortieth of a pixel on the 480px leaf. They are
 *   spaced by error, not evenly, so they bunch where the blade turns hardest.
 *
 * What that buys, measured:
 *
 * - **Curvature is near-continuous.** At every join but the apex it changes by
 *   at most **4.2%** of the sharpest curvature on the outline, and at the base
 *   vertex by 0.17%. The version before this one jumped **83%** at the right
 *   shoulder and **76%** at the left, and those two jumps read as knuckles:
 *   the margin ran nearly straight and then bent hard into the base curve.
 * - **The apex is still the one corner**, where the margins meet at 32.8°.
 * - The margins are **not mirror images**: the lower-right one is 33 units wide
 *   and peaks at 42% of the way up, the upper-left one 29 units at 36%. The
 *   asymmetry is what keeps it organic rather than an almond.
 * - A margin running from its widest point to a drawn-out tip has to carry one
 *   inflection — the slope steepens, then flattens into the point. Real leaves
 *   do this too. What matters is its depth: the outline dips 1.5 units inside
 *   its own convex hull, which reads as a leaf.
 *
 * `tests/unit/leafframe.test.ts` checks all of this against the strings below,
 * so a careless edit to a control point fails the suite.
 *
 * The blade spans x 16.2..82.2 and y 5..101.9: it stops short of the bottom so
 * the petiole has room below it, and the petiole ends at y 115.4, inside the
 * viewBox, because an SVG clips to its own viewport.
 */
export const LEAF_VIEWBOX_WIDTH = 100;
export const LEAF_VIEWBOX_HEIGHT = 120;
export const LEAF_VIEWBOX = `0 0 ${LEAF_VIEWBOX_WIDTH} ${LEAF_VIEWBOX_HEIGHT}`;

/** Where the blade meets the petiole: the start of the midrib and the end of the stem. */
export const LEAF_BASE = '30 100';

/**
 * The silhouette: apex at top right, base at bottom left, one corner only.
 * Fourteen cubics: eight from the base up the lower-right margin to the apex,
 * then six back down the upper-left margin to the base.
 */
export const LEAF_OUTLINE =
  `M${LEAF_BASE} C34.7 102.33 40.4 102.55 46.84 100.49 C50.06 99.46 53.49 97.88 57.07 95.74` +
  ' C60.65 93.6 64.41 90.9 68.04 87.53 C75.29 80.79 82.23 71.36 82.17 57.14' +
  ' C82.15 53.59 81.7 49.74 80.81 45.63 C79.91 41.51 78.58 37.13 77.01 32.57' +
  ' C75.44 28.01 73.62 23.27 72.16 18.58 C70.7 13.88 69.56 9.22 70 5' +
  ' C67.26 8.41 63.88 11.45 60.4 14.27 C56.91 17.1 53.3 19.71 49.85 22.23' +
  ' C42.96 27.26 36.77 31.93 31.96 36.6 C22.33 45.93 18.06 55.32 16.72 64.09' +
  ' C15.38 72.86 16.69 80.83 19.14 87.03 C21.6 93.22 25.3 97.67 30 100 Z';

/**
 * The midrib: a gentle curve up the blade's centre line, from the base to 8%
 * short of the apex, bowing a little toward the broader margin — which is
 * where the centre line of an asymmetric blade actually sits.
 */
export const LEAF_MIDRIB = `M${LEAF_BASE} C47.58 67.14 56.76 44.16 66.8 12.6`;

/**
 * The petiole, drawn from its tip up to the base so that stem and midrib draw
 * as one line. It leaves the blade along the midrib's own tangent, so the two
 * are collinear at the join, then curls away. It is drawn **outside** the mask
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
 * The blade as a CSS mask image: the same path, in its own little SVG
 * document, as a data URI. `preserveAspectRatio="none"` lets it stretch to
 * whatever box it masks, and the box is always the shape's own 5:6, so it
 * lands exactly where a drawn blade would.
 *
 * Only the alpha of the mask matters, so the fill colour is arbitrary.
 * The URI is percent-encoded in full: an unencoded `#` ends a URL, and
 * Firefox rejects the rest.
 */
const MASK_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LEAF_VIEWBOX}" preserveAspectRatio="none">` +
  `<path d="${LEAF_OUTLINE}" fill="black"/></svg>`;

export const LEAF_MASK_IMAGE = `url("data:image/svg+xml,${encodeURIComponent(MASK_SVG)}")`;
