import { describe, expect, it } from 'vitest';

import {
  AA_NON_TEXT,
  contrastLevel,
  contrastRatio,
  formatRatio,
  parseHex,
  passesAaNormal,
  relativeLuminance,
} from '../../src/lib/contrast';

describe('parseHex', () => {
  it('reads six-digit hex with or without the hash', () => {
    expect(parseHex('#1E3A2B')).toEqual({ r: 30, g: 58, b: 43 });
    expect(parseHex('1e3a2b')).toEqual({ r: 30, g: 58, b: 43 });
  });

  it('expands three-digit shorthand', () => {
    expect(parseHex('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHex('#f0a')).toEqual({ r: 255, g: 0, b: 170 });
  });

  it('accepts and ignores alpha', () => {
    expect(parseHex('#1e3a2b80')).toEqual({ r: 30, g: 58, b: 43 });
    expect(parseHex('#abcd')).toEqual({ r: 170, g: 187, b: 204 });
  });

  it('refuses anything that is not a hex colour', () => {
    expect(() => parseHex('rebeccapurple')).toThrow(/Not a hex colour/);
    expect(() => parseHex('#12345')).toThrow(/Not a hex colour/);
    expect(() => parseHex('')).toThrow(/Not a hex colour/);
  });
});

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 10);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 10);
  });

  it('matches the WCAG value for mid grey', () => {
    // #808080 is 0.21586 by the WCAG formula.
    expect(relativeLuminance('#808080')).toBeCloseTo(0.21586, 5);
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 10);
    expect(contrastRatio('#3d6b3f', '#3d6b3f')).toBeCloseTo(1, 10);
  });

  it('does not care which way round the colours are given', () => {
    expect(contrastRatio('#232421', '#ffc20e')).toBeCloseTo(
      contrastRatio('#ffc20e', '#232421'),
      10,
    );
  });

  it('accepts parsed rgb as well as hex', () => {
    expect(contrastRatio(parseHex('#000'), parseHex('#fff'))).toBeCloseTo(21, 10);
  });
});

describe('the pairs the design system relies on', () => {
  const yellow = '#ffc20e';
  const forest = '#1e3a2b';
  const leaf = '#3d6b3f';
  const ink = '#232421';
  const inkMuted = '#5a5c55';
  const paper = '#ffffff';
  const mist = '#f2f4ee';
  const yellowSoft = '#fff3c4';

  it('passes the combinations marked ✅', () => {
    expect(passesAaNormal(ink, yellow)).toBe(true);
    expect(passesAaNormal(paper, forest)).toBe(true);
    expect(passesAaNormal(yellow, forest)).toBe(true);
    expect(passesAaNormal(leaf, paper)).toBe(true);
    expect(passesAaNormal(inkMuted, paper)).toBe(true);
    expect(passesAaNormal(inkMuted, mist)).toBe(true);
  });

  it('fails yellow text on paper, which the design system forbids', () => {
    expect(passesAaNormal(yellow, paper)).toBe(false);
  });

  it('reports the measured ratios for the pairs in DESIGN_SYSTEM.md', () => {
    // These are the measured values. Two of them did not match the table in
    // DESIGN_SYSTEM.md, which said ~12:1 and ~11:1; the table now carries
    // these numbers instead. Both still pass AA comfortably.
    expect(contrastRatio(ink, yellow)).toBeCloseTo(9.64, 2);
    expect(contrastRatio(paper, forest)).toBeCloseTo(12.39, 2);
    expect(contrastRatio(yellow, forest)).toBeCloseTo(7.65, 2);
    expect(contrastRatio(yellow, paper)).toBeCloseTo(1.62, 2);
  });

  /**
   * The call to action moved off forest because the footer is forest too and
   * the two merged into one block. Everything the band carries has to clear AA
   * on the pale surface, and the surface itself has to read as a change.
   */
  it('passes everything the yellow-soft band carries', () => {
    expect(passesAaNormal(ink, yellowSoft)).toBe(true);
    expect(passesAaNormal(inkMuted, yellowSoft)).toBe(true);
    expect(passesAaNormal(leaf, yellowSoft)).toBe(true);

    // The secondary button on it: paper on a forest fill, and that fill
    // against the band as a non-text boundary.
    expect(passesAaNormal(paper, forest)).toBe(true);
    expect(contrastRatio(forest, yellowSoft)).toBeGreaterThan(AA_NON_TEXT);

    // And the band against the forest footer underneath it.
    expect(contrastRatio(yellowSoft, forest)).toBeCloseTo(11.13, 2);
  });

  /**
   * The dots a reader's eye follows down a timeline. They carry meaning, so
   * they are held to the 3:1 of a non-text indicator, not to a text ratio.
   */
  it('passes the timeline marker on every band it can sit on', () => {
    for (const band of [paper, mist, yellowSoft, yellow]) {
      expect(contrastRatio(leaf, band)).toBeGreaterThan(AA_NON_TEXT);
    }

    // Which is why it is not leaf on forest: that is the one band where the
    // marker turns yellow.
    expect(contrastRatio(leaf, forest)).toBeLessThan(AA_NON_TEXT);
    expect(contrastRatio(yellow, forest)).toBeGreaterThan(AA_NON_TEXT);
  });

  it('warns that --color-line is decorative only', () => {
    // 1.34:1. Fine for a plain divider, but it must never be the only thing
    // carrying meaning, and it is not usable as a control border.
    expect(contrastRatio('#dce0d5', paper)).toBeLessThan(3);
  });
});

describe('formatRatio', () => {
  it('rounds down, so a ratio is never reported better than it is', () => {
    expect(formatRatio(4.49)).toBe('4.4:1');
    expect(formatRatio(21)).toBe('21.0:1');
    expect(formatRatio(1)).toBe('1.0:1');
  });
});

describe('contrastLevel', () => {
  it('names the level a ratio reaches', () => {
    expect(contrastLevel(21)).toBe('AAA');
    expect(contrastLevel(7)).toBe('AAA');
    expect(contrastLevel(4.5)).toBe('AA');
    expect(contrastLevel(3)).toBe('AA Large');
    expect(contrastLevel(2.9)).toBe('fail');
  });
});
