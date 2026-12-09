import { variants } from '../../lib/cx';

/**
 * How wide the leaf is drawn. Each size is an intrinsic width, not `w-full`:
 * without a photo the leaf has no content to give it a size, so a percentage
 * width would collapse to nothing in any shrink-to-fit parent. `max-w-full`
 * on the component keeps it inside a 360px phone.
 *
 * The widths are `--container-leaf-*` tokens in px, not spacing utilities.
 * The root font-size is 18px (--text-body), so Tailwind's rem-based scale is
 * 12.5% bigger than its names suggest — w-70 renders at 315px, not 280.
 */
export const leafSizes = variants({
  /** 280px. */
  sm: 'w-leaf-sm',
  /** 360px. */
  md: 'w-leaf-md',
  /** 480px: the hero on a wide screen. */
  lg: 'w-leaf-lg',
  /**
   * Fills the box it is given instead of carrying a width of its own, for a
   * panel that has already decided its own shape — the featured project's
   * placeholder. Setting both sides makes the component's `aspect-5/6` moot,
   * which is the point: the SVG inside letterboxes the leaf with
   * `preserveAspectRatio`, so it stays the right shape, centred, whatever
   * shape the panel is.
   */
  fit: 'h-full w-full',
});

export type LeafSize = (typeof leafSizes.keys)[number];
