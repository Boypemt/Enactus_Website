import { variants } from '../../lib/cx';

/**
 * A section owns the background *and* the text colour for its tone, so nothing
 * inside ever has to set a colour and no child can end up with ink on forest.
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
  yellow: 'on-yellow bg-yellow text-ink',
  forest: 'on-dark bg-forest text-paper',
});

/** DESIGN_SYSTEM.md sets the default band at py-16 / md:py-24; `md` is a tighter one. */
export const sectionSpacing = variants({
  md: 'py-12 md:py-16',
  lg: 'py-16 md:py-24',
});

export type SectionTone = (typeof sectionTones.keys)[number];
export type SectionSpacing = (typeof sectionSpacing.keys)[number];
