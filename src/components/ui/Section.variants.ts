import { variants } from '../../lib/cx';

/**
 * A section owns the background *and* the text colour for its tone, so nothing
 * inside ever has to set a colour and no child can end up with ink on forest.
 *
 * For paper and mist the colour is the page default. For the other two it
 * comes with the marker class: .on-dark is paper text and .on-yellow is ink
 * text (see global.css), so any element marked as that surface is legible,
 * not only a Section.
 *
 * `on-dark` switches the focus ring from leaf to yellow (see global.css). Only
 * forest needs it: leaf on yellow measures 3.84:1, which clears the 3:1 that
 * a non-text indicator needs.
 *
 * `on-yellow` is the other half of that marker pair, and exists for .text-quiet:
 * ink-muted on yellow is 4.1:1, under AA, so quiet text on a yellow band has
 * to stay ink.
 */
export const sectionTones = variants({
  paper: 'bg-paper text-ink',
  mist: 'bg-mist text-ink',
  /**
   * A pale band that is still warm. It takes no marker class because nothing
   * on it needs one: measured against yellow-soft, ink is 14.02:1, ink-muted
   * is 6.09:1 and a leaf link is 5.59:1, so the page defaults all pass. It is
   * a light band like paper and mist, not a second yellow field.
   */
  'yellow-soft': 'bg-yellow-soft text-ink',
  yellow: 'on-yellow bg-yellow',
  forest: 'on-dark bg-forest',
});

/** DESIGN_SYSTEM.md sets the default band at py-16 / md:py-24; `md` is a tighter one. */
export const sectionSpacing = variants({
  md: 'py-12 md:py-16',
  lg: 'py-16 md:py-24',
});

/**
 * How a band arranges its heading and its content.
 *
 * `stacked` is the default everywhere: the heading sits above the content and
 * the band is one column. `side-heading` is for a text-heavy band — from the
 * `lg` breakpoint up the heading moves into a left column a third of the
 * measure wide and the content takes the remaining two thirds, so the reader
 * sees what the block is and its first line at the same time. Below `lg`
 * there is no grid at all and it is the stacked layout, untouched.
 */
export type SectionLayout = 'stacked' | 'side-heading';

export type SectionTone = (typeof sectionTones.keys)[number];
export type SectionSpacing = (typeof sectionSpacing.keys)[number];
