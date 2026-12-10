/**
 * Breaking a share-card title into lines.
 *
 * None of this is guesswork about where Thai breaks. `Intl.Segmenter` carries
 * ICU's Thai dictionary, which is what the browser's own line breaker uses, so
 * a title breaks here where it would break on the page: between words, never
 * inside one, and never between a letter and the vowel or tone mark sitting
 * on it.
 *
 * Everything here is pure. It is given the width of each piece of text and
 * returns lines; the measuring, which needs a font and a renderer, is in
 * src/lib/og-image.ts. That is what lets these rules be tested with made-up
 * widths instead of a rasteriser.
 */

/** What widths are measured at. A line's width scales with the font size. */
export const REFERENCE_SIZE = 100;

/** The width of a piece of text, in px, at `REFERENCE_SIZE`. */
export type WidthAt = (text: string) => number;

/**
 * The pieces a line may be built from: one word each, carrying whatever
 * spaces and punctuation followed it, so joining them back gives the title
 * unchanged and no line can start with a space.
 */
export function wordChunks(text: string, locale: string): string[] {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
  const chunks: string[] = [];

  let current = '';
  let hasWord = false;

  for (const { segment, isWordLike } of segmenter.segment(text)) {
    if (isWordLike === true && hasWord) {
      chunks.push(current);
      current = '';
      hasWord = false;
    }
    current += segment;
    hasWord ||= isWordLike === true;
  }

  if (current !== '') chunks.push(current);
  return chunks;
}

/** Every piece of text a measurer must know the width of to break this title. */
export function measurableParts(chunks: string[]): string[] {
  return [...new Set(chunks.flatMap((chunk) => [chunk, chunk.trimEnd()]))].filter(
    (part) => part !== '',
  );
}

/** The text of a line: its chunks joined, with the last one's space dropped. */
export function lineText(chunks: string[]): string {
  return chunks.join('').trimEnd();
}

/**
 * How wide a line of these chunks is.
 *
 * The chunks' widths are added rather than the joined line being measured
 * again: measured against whole lines the sum is right to two parts in a
 * thousand, and it means every width a title needs comes from one pass of the
 * renderer. The last chunk is measured without its trailing space, which is
 * not drawn at the end of a line.
 */
export function lineWidth(chunks: string[], widthAt: WidthAt): number {
  if (chunks.length === 0) return 0;

  const last = chunks[chunks.length - 1] ?? '';
  const rest = chunks.slice(0, -1);

  return rest.reduce((total, chunk) => total + widthAt(chunk), widthAt(last.trimEnd()));
}

/** Fill each line as far as it goes, then start the next one. */
export function greedyLines(
  chunks: string[],
  widthAt: WidthAt,
  maxWidth: number,
): string[][] {
  const lines: string[][] = [];
  let line: string[] = [];

  for (const chunk of chunks) {
    if (line.length > 0 && lineWidth([...line, chunk], widthAt) > maxWidth) {
      lines.push(line);
      line = [chunk];
    } else {
      line.push(chunk);
    }
  }

  if (line.length > 0) lines.push(line);
  return lines;
}

/**
 * The same lines, evened out: what `text-wrap: balance` does on the page.
 *
 * Greedy filling leaves a long first line and a short last one, which on a
 * card reads as a mistake. Narrowing the box as far as it will go without
 * costing a line is what balances it, and the narrowest such box is found by
 * halving the interval rather than by trying every width.
 */
export function balancedLines(
  chunks: string[],
  widthAt: WidthAt,
  maxWidth: number,
): string[][] {
  const greedy = greedyLines(chunks, widthAt, maxWidth);
  if (greedy.length < 2) return greedy;

  let tooNarrow = Math.max(...chunks.map((chunk) => lineWidth([chunk], widthAt)));
  let wideEnough = maxWidth;

  // Twenty halvings of a 1200px card settle to a thousandth of a pixel.
  for (let step = 0; step < 20; step += 1) {
    const middle = (tooNarrow + wideEnough) / 2;
    if (greedyLines(chunks, widthAt, middle).length <= greedy.length) {
      wideEnough = middle;
    } else {
      tooNarrow = middle;
    }
  }

  return greedyLines(chunks, widthAt, wideEnough);
}

/**
 * Chunks no wider than the box.
 *
 * A single word wider than the column has nowhere to break, and a line that
 * cannot break runs across the leaf. Rather than let that happen the word is
 * cut between grapheme clusters, which still never separates a Thai letter
 * from its vowel. It is a last resort: `fitTitle` shrinks the type first, and
 * a title that reaches this is one to rewrite.
 */
export function splitOversized(
  chunks: string[],
  widthAt: WidthAt,
  maxWidth: number,
): string[] {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const out: string[] = [];

  for (const chunk of chunks) {
    if (lineWidth([chunk], widthAt) <= maxWidth) {
      out.push(chunk);
      continue;
    }

    let piece = '';
    for (const { segment } of segmenter.segment(chunk)) {
      if (piece !== '' && lineWidth([piece + segment], widthAt) > maxWidth) {
        out.push(piece);
        piece = '';
      }
      piece += segment;
    }
    if (piece !== '') out.push(piece);
  }

  return out;
}

export interface TitleFit {
  lines: string[];
  fontSize: number;
}

export interface FitTitleInput {
  text: string;
  /** The page's language, so Thai is broken with the Thai dictionary. */
  locale: string;
  /** The width of a piece of text at `REFERENCE_SIZE`. */
  widthAt: WidthAt;
  /** The text column: how wide a line may be before it reaches the leaf. */
  maxWidth: number;
  maxLines: number;
  /** Type sizes to try, largest first. */
  sizes: readonly number[];
}

/**
 * The biggest size at which the title fits the column in `maxLines` or fewer,
 * and the lines it breaks into there.
 *
 * If no size in the ladder fits — a title far longer than any page has — the
 * smallest is used and the words are broken where they must be, so the card
 * is crowded rather than written across the leaf.
 */
export function fitTitle({
  text,
  locale,
  widthAt,
  maxWidth,
  maxLines,
  sizes,
}: FitTitleInput): TitleFit {
  const chunks = wordChunks(text, locale);
  const scaled =
    (fontSize: number): WidthAt =>
    (part) =>
      (widthAt(part) * fontSize) / REFERENCE_SIZE;

  for (const fontSize of sizes) {
    const at = scaled(fontSize);
    if (chunks.some((chunk) => lineWidth([chunk], at) > maxWidth)) continue;

    const lines = balancedLines(chunks, at, maxWidth);
    if (lines.length <= maxLines) return { lines: lines.map(lineText), fontSize };
  }

  const fontSize = sizes[sizes.length - 1] ?? REFERENCE_SIZE;
  const at = scaled(fontSize);

  return {
    lines: balancedLines(splitOversized(chunks, at, maxWidth), at, maxWidth).map(
      lineText,
    ),
    fontSize,
  };
}
