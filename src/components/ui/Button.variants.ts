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

export const buttonSizes = variants({
  /** 48px tall: the minimum tap target. */
  md: 'min-h-12 px-5 text-body',
  /** 56px tall, for a hero call to action. */
  lg: 'min-h-14 px-7 text-lead',
});

export type ButtonVariant = (typeof buttonVariants.keys)[number];
export type ButtonSize = (typeof buttonSizes.keys)[number];
