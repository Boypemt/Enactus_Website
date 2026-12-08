import { variants } from '../../lib/cx';

/**
 * Visual size, independent of the semantic level. Without `size` a Heading
 * adds no class at all and the base layer in global.css sizes it from the
 * tag, so the scale lives in exactly one place.
 */
export const headingSizes = variants({
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
});

export type HeadingSize = (typeof headingSizes.keys)[number];
export type HeadingLevel = 1 | 2 | 3 | 4;
