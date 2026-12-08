/**
 * Button's variant maps. They live outside Button.astro because an Astro
 * component may not export values, and because the styleguide iterates
 * `.keys` to show every variant without repeating the list.
 */
import { variants } from '../../lib/cx';

export const buttonVariants = variants({
  /** Yellow fill, ink text: 9.64:1. The one call to action per screen. */
  primary: 'bg-yellow text-ink hover:bg-yellow-deep',
  /** Forest fill, paper text: 12.39:1. The quieter of two real actions. */
  secondary: 'bg-forest text-paper hover:bg-forest-deep',
  /** No fill. For a third action, where a filled button would shout. */
  ghost: 'text-ink underline-offset-4 hover:underline',
  /** The ghost of a dark section: yellow on forest is 7.65:1. */
  onDark: 'border-2 border-yellow text-yellow hover:bg-yellow hover:text-ink',
});

/**
 * Sizes. The rendered heights are larger than the utility names suggest: the
 * root font-size is 18px (--text-body), so every rem on this site is 18px and
 * min-h-12 is 54px, not 48px. That is the right direction for a tap target,
 * but it is worth knowing before anyone trims a number here.
 */
export const buttonSizes = variants({
  /** 54px tall. Comfortably over the 48px minimum tap target. */
  md: 'min-h-12 px-5 text-body',
  /** 63px tall, for a hero call to action. */
  lg: 'min-h-14 px-7 text-lead',
});

export type ButtonVariant = (typeof buttonVariants.keys)[number];
export type ButtonSize = (typeof buttonSizes.keys)[number];
