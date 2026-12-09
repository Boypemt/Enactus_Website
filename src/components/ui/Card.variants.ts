import { variants } from '../../lib/cx';

/**
 * Card tones. A card sits on paper or on mist and takes the other one, so it
 * stays visible against its section without a shadow (DESIGN_SYSTEM.md →
 * Spacing, radius, shadow: no shadow by default).
 */
export const cardTones = variants({
  paper: 'bg-paper',
  mist: 'bg-mist',
});

export type CardTone = (typeof cardTones.keys)[number];

/**
 * How much room a card takes.
 *
 * `default` is the card in a grid: media on top, text under it. `feature` is
 * the one-card-on-the-page layout — from `md` up the media moves to the side
 * and the text sits beside it, so a list with a single entry fills the measure
 * instead of leaving two thirds of the row empty. On a phone the two are the
 * same stack; only the padding differs.
 */
export const cardSizes = variants({
  default: 'flex-col',
  feature: 'flex-col md:flex-row md:items-stretch',
});

/**
 * The media box, which only `feature` sizes: half the card, side by side.
 *
 * Side by side the two columns stretch to the taller of them, and the media
 * fills its column rather than sitting at the top of it with white
 * underneath. It keeps the aspect ratio it was given: that ratio is what
 * decides the row's height when the media is the taller of the two, and
 * dropping it let the leaf placeholder's own proportions set the height
 * instead — a 700px card for four lines of text.
 */
export const cardMedia = variants({
  default: '',
  feature: 'md:w-1/2 md:shrink-0 md:[&>*]:h-full',
});

/** The body. A feature card is the page's one card, so it breathes more. */
export const cardBody = variants({
  default: 'p-5',
  feature: 'p-6 md:flex-1 md:justify-center md:p-8',
});

export type CardSize = (typeof cardSizes.keys)[number];
