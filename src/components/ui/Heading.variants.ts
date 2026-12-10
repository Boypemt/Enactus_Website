import { variants } from '../../lib/cx';

/**
 * Visual size, independent of the semantic level. Without `size` a Heading
 * adds no class at all and the base layer in global.css sizes it from the
 * tag, so the scale lives in exactly one place.
 *
 * `lead` is the step below h3, for a heading that is there to give a block
 * structure rather than to be read as a title — the name of a partner
 * organisation on the contact page is an h3 so the page has an outline, but
 * on the page it is a link in a list and at h3 it took three lines of a
 * 360px screen and shouted over the band's own heading.
 */
export const headingSizes = variants({
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
  lead: 'text-lead',
});

export type HeadingSize = (typeof headingSizes.keys)[number];
export type HeadingLevel = 1 | 2 | 3 | 4;
