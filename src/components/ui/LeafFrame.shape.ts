/**
 * The leaf. One silhouette, drawn once, used as a clip path for a photo and as
 * the outline of the empty leaf.
 *
 * Both paths are written on a 100 x 120 grid, which is the shape's natural
 * aspect (5:6). OUTLINE is also published normalised to 0..1, because an
 * objectBoundingBox clipPath takes fractions of the element it clips, which is
 * what lets one path fit a leaf of any size.
 *
 * The shape is deliberately not an ellipse: the apex sits right of centre, the
 * base left of it, and the two margins bulge by different amounts, so the
 * midrib runs as a diagonal and the two halves of the blade are different
 * sizes — which is what a real leaf looks like.
 */
export const LEAF_VIEWBOX_WIDTH = 100;
export const LEAF_VIEWBOX_HEIGHT = 120;
export const LEAF_VIEWBOX = `0 0 ${LEAF_VIEWBOX_WIDTH} ${LEAF_VIEWBOX_HEIGHT}`;

/** The silhouette, apex at top right, base at bottom left. */
export const LEAF_OUTLINE =
  'M87 3 C99 31 94 74 65 100 C51 112 29 119 18 113 C8 105 3 58 31 23 C50 8 79 -1 87 3 Z';

/** The midrib, base to apex, with the slight bow a real one has. */
export const LEAF_MIDRIB = 'M21 108 C40 91 55 57 84 8';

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
