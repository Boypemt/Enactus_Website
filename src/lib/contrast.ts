/**
 * Contrast ratios, so the styleguide can measure the design system rather than
 * repeat the numbers written in docs/DESIGN_SYSTEM.md. If a token changes, the
 * page tells the truth about it straight away.
 *
 * The maths is WCAG 2.x: relative luminance, then (L1 + 0.05) / (L2 + 0.05).
 * https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** WCAG 2.2 AA thresholds. */
export const AA_NORMAL = 4.5;
export const AA_LARGE = 3;
/** AA for icons, borders and other non-text things that carry meaning. */
export const AA_NON_TEXT = 3;

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/**
 * Parse #rgb, #rgba, #rrggbb or #rrggbbaa. Alpha is accepted and ignored:
 * a contrast ratio needs the colour as it is actually painted, and this
 * project's tokens are all opaque.
 */
export function parseHex(hex: string): Rgb {
  const match = HEX.exec(hex.trim());
  if (!match) {
    throw new Error(`Not a hex colour: ${hex}`);
  }

  let digits = match[1];
  if (digits.length === 3 || digits.length === 4) {
    digits = [...digits].map((d) => d + d).join('');
  }

  return {
    r: Number.parseInt(digits.slice(0, 2), 16),
    g: Number.parseInt(digits.slice(2, 4), 16),
    b: Number.parseInt(digits.slice(4, 6), 16),
  };
}

/** One sRGB channel, 0-255, linearised. */
function linearise(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance: 0 for black, 1 for white. */
export function relativeLuminance(colour: Rgb | string): number {
  const { r, g, b } = typeof colour === 'string' ? parseHex(colour) : colour;
  return 0.2126 * linearise(r) + 0.7152 * linearise(g) + 0.0722 * linearise(b);
}

/**
 * The contrast ratio between two colours, from 1 (identical) to 21
 * (black on white). The order of the arguments does not matter.
 */
export function contrastRatio(a: Rgb | string, b: Rgb | string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Rounded down to one decimal, so a ratio is never reported better than it is. */
export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;
}

export type ContrastLevel = 'AAA' | 'AA' | 'AA Large' | 'fail';

/** What a ratio is good enough for, as text. */
export function contrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= AA_NORMAL) return 'AA';
  if (ratio >= AA_LARGE) return 'AA Large';
  return 'fail';
}

/** Does this pair pass AA for body text? */
export function passesAaNormal(a: Rgb | string, b: Rgb | string): boolean {
  return contrastRatio(a, b) >= AA_NORMAL;
}
