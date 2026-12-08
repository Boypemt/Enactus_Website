import { variants } from '../../lib/cx';

/**
 * Horizontal measure. The gutter is the same in all three (16px on a phone,
 * 24px from md up) so that content lines up across sections of different
 * widths; only the maximum changes.
 */
export const containerSizes = variants({
  /** 65ch: the reading measure for body copy. */
  prose: 'max-w-prose',
  /** The site default from DESIGN_SYSTEM.md. */
  default: 'max-w-6xl',
  /** For a full-width media row or a wide grid. */
  wide: 'max-w-7xl',
});

export type ContainerSize = (typeof containerSizes.keys)[number];
