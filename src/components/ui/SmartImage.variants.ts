import { variants } from '../../lib/cx';

/**
 * Fixed aspect ratios. With one set, the image fills a box of that shape and
 * is cropped; with `auto` it keeps its own proportions.
 *
 * A ratio is what stops a page jumping as images load, so prefer one in any
 * grid or card.
 */
export const imageRatios = variants({
  auto: '',
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-3/4',
});

export type ImageRatio = (typeof imageRatios.keys)[number];
