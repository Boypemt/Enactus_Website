import { describe, expect, it } from 'vitest';

import {
  balancedLines,
  fitTitle,
  greedyLines,
  lineText,
  lineWidth,
  measurableParts,
  REFERENCE_SIZE,
  splitOversized,
  wordChunks,
  type WidthAt,
} from '../../src/lib/og-text';

/**
 * A stand-in for the font: every character is ten units wide at the reference
 * size, so a width is a character count and a failure is readable.
 */
const TEN: WidthAt = (text) => text.length * 10;

const THAI_TITLE = 'ใช้ธุรกิจสร้างรายได้ให้ชุมชน ควบคู่กับการดูแลสิ่งแวดล้อม';

describe('wordChunks', () => {
  it('breaks Thai between words, which it writes with no spaces', () => {
    const chunks = wordChunks('ใช้ธุรกิจสร้างรายได้', 'th-TH');

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join('')).toBe('ใช้ธุรกิจสร้างรายได้');
  });

  it('never cuts a letter away from the vowel or tone mark on it', () => {
    // Every chunk must start with a letter, not with a combining mark.
    const combining = /^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/;

    for (const chunk of wordChunks(THAI_TITLE, 'th-TH')) {
      expect(chunk).not.toMatch(combining);
    }
  });

  it('keeps a space with the word before it, so no line starts with one', () => {
    for (const chunk of wordChunks('Join Enactus CMU', 'en-US')) {
      expect(chunk).not.toMatch(/^\s/);
    }
  });

  it('keeps punctuation with the word it follows', () => {
    expect(wordChunks('income, caring', 'en-US')[0]).toBe('income, ');
  });

  it('gives back the title unchanged when joined', () => {
    for (const [text, locale] of [
      [THAI_TITLE, 'th-TH'],
      ['Building community income, caring for the environment', 'en-US'],
    ] as const) {
      expect(wordChunks(text, locale).join('')).toBe(text);
    }
  });
});

describe('lineWidth', () => {
  it('adds the chunks up and drops the space at the end of the line', () => {
    expect(lineWidth(['ab ', 'cd'], TEN)).toBe(50);
    // The trailing space of the last chunk is not drawn, so it is not counted.
    expect(lineWidth(['ab ', 'cd '], TEN)).toBe(50);
  });

  it('is nothing for no chunks', () => {
    expect(lineWidth([], TEN)).toBe(0);
  });
});

describe('greedyLines', () => {
  const chunks = ['aaaa ', 'bbbb ', 'cccc ', 'dddd'];

  it('fills each line as far as it goes', () => {
    expect(greedyLines(chunks, TEN, 100).map(lineText)).toEqual([
      'aaaa bbbb',
      'cccc dddd',
    ]);
  });

  it('puts everything on one line when there is room', () => {
    expect(greedyLines(chunks, TEN, 1000).map(lineText)).toEqual(['aaaa bbbb cccc dddd']);
  });

  it('never drops or reorders a word', () => {
    expect(greedyLines(chunks, TEN, 60).flat().join('')).toBe(chunks.join(''));
  });
});

describe('balancedLines', () => {
  it('evens the lines out without costing one', () => {
    const chunks = ['aaaa ', 'bbbb ', 'cccc ', 'd'];

    // Greedy leaves "aaaa bbbb cccc" and a lonely "d".
    expect(greedyLines(chunks, TEN, 150).map(lineText)).toEqual(['aaaa bbbb cccc', 'd']);
    expect(balancedLines(chunks, TEN, 150).map(lineText)).toEqual([
      'aaaa bbbb',
      'cccc d',
    ]);
  });

  it('leaves a single line alone', () => {
    expect(balancedLines(['aaaa'], TEN, 500).map(lineText)).toEqual(['aaaa']);
  });

  it('keeps the same number of lines as filling greedily', () => {
    const chunks = wordChunks(THAI_TITLE, 'th-TH');

    expect(balancedLines(chunks, TEN, 400)).toHaveLength(
      greedyLines(chunks, TEN, 400).length,
    );
  });
});

describe('splitOversized', () => {
  it('cuts a word that cannot fit any line, and nothing else', () => {
    const chunks = ['short ', 'aaaaaaaaaaaa'];
    const out = splitOversized(chunks, TEN, 60);

    expect(out[0]).toBe('short ');
    expect(out.join('')).toBe(chunks.join(''));
    for (const piece of out) expect(lineWidth([piece], TEN)).toBeLessThanOrEqual(60);
  });

  it('cuts between grapheme clusters, so a Thai mark stays on its letter', () => {
    const out = splitOversized([THAI_TITLE], TEN, 100);

    expect(out.join('')).toBe(THAI_TITLE);
    for (const piece of out) {
      expect(piece).not.toMatch(/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/);
    }
  });
});

describe('measurableParts', () => {
  it('asks for each chunk and the same chunk without its trailing space', () => {
    expect(measurableParts(['ab ', 'cd'])).toEqual(['ab ', 'ab', 'cd']);
  });

  it('asks for nothing twice and never for an empty string', () => {
    const parts = measurableParts(['ab ', 'ab ', ' ']);

    expect(new Set(parts).size).toBe(parts.length);
    expect(parts).not.toContain('');
  });
});

describe('fitTitle', () => {
  const sizes = [100, 50, 25] as const;
  const fit = (text: string, maxWidth: number, maxLines = 3) =>
    fitTitle({ text, locale: 'en-US', widthAt: TEN, maxWidth, maxLines, sizes });

  it('uses the biggest size the title fits at', () => {
    // "Join" is 40 wide at 100, 20 at 50.
    expect(fit('Join', 40).fontSize).toBe(100);
    expect(fit('Join', 30).fontSize).toBe(50);
  });

  it('takes a smaller size rather than a fourth line', () => {
    // At 100 this needs four lines in an 80-wide column; at 50 it needs two.
    expect(fit('one two three four five six', 80, 3)).toMatchObject({
      fontSize: 50,
    });
    expect(fit('one two three four five six', 80, 3).lines.length).toBeLessThanOrEqual(3);
  });

  it('keeps every line inside the column', () => {
    const { lines, fontSize } = fit('one two three four five six', 120);

    for (const line of lines) {
      expect((TEN(line) * fontSize) / REFERENCE_SIZE).toBeLessThanOrEqual(120);
    }
  });

  it('loses no words, whatever it has to do to fit them', () => {
    const text = 'one two three four five six';

    for (const maxWidth of [500, 200, 120, 60, 20]) {
      expect(fit(text, maxWidth).lines.join(' ').replace(/\s+/g, ' ')).toBe(text);
    }
  });

  it('breaks a word that cannot fit even at the smallest size', () => {
    const { lines } = fit('antidisestablishmentarianism', 40);

    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join('')).toBe('antidisestablishmentarianism');
  });
});
