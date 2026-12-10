/**
 * The share cards, painted at build time.
 *
 * One card per page per language: a yellow field, the page's own title in
 * IBM Plex Sans Thai 700, the wordmark along the bottom, and the leaf from
 * the hero drawn down the right-hand side.
 *
 * Why it is painted rather than photographed: a card has to say which page it
 * is, in the page's own language, and the titles change. A set of PNGs checked
 * into the repo would be fourteen binaries that nobody can diff and that go
 * stale the first time a title is edited. Here the card is a function of the
 * title, the tokens and the leaf, so changing any of the three repaints every
 * card on the next build.
 *
 * satori lays the card out and turns the text into paths — it shapes Thai
 * correctly, tone marks over vowels and all — and resvg rasterises the result.
 * Both run only here, in a Node file the browser never loads.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';

import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

import {
  LEAF_MIDRIB,
  LEAF_MIDRIB_WIDTH,
  LEAF_OUTLINE,
  LEAF_STEM,
  LEAF_STEM_WIDTH,
  LEAF_VIEWBOX,
  LEAF_VIEWBOX_HEIGHT,
  LEAF_VIEWBOX_WIDTH,
} from '../components/ui/LeafFrame.shape';
import type { Locale } from '../i18n/utils';
import { localeTags } from '../i18n/utils';
import { colourToken } from './theme';
import { OG_HEIGHT, OG_WIDTH } from './og';
import {
  fitTitle,
  measurableParts,
  REFERENCE_SIZE,
  wordChunks,
  type TitleFit,
} from './og-text';

const require = createRequire(import.meta.url);

/**
 * @fontsource ships one file per writing system. The card needs both: a Thai
 * title can hold "Enactus CMU", and an English one is Latin throughout. They
 * are registered under different family names and listed in order, because
 * satori falls back between families, not between two files that claim the
 * same name — given one name it picks the first and draws the rest as boxes.
 *
 * Only weight 700 is loaded. Nothing on the card is set in anything else.
 */
const FONT_FILES = {
  thai: '@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-thai-700-normal.woff',
  latin: '@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-latin-700-normal.woff',
} as const;

const FONT_FAMILY = 'PlexThai, PlexLatin';

let fonts: { name: string; data: Buffer; weight: 700; style: 'normal' }[] | undefined;

function loadFonts(): NonNullable<typeof fonts> {
  fonts ??= [
    {
      name: 'PlexThai',
      data: fs.readFileSync(require.resolve(FONT_FILES.thai)),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'PlexLatin',
      data: fs.readFileSync(require.resolve(FONT_FILES.latin)),
      weight: 700,
      style: 'normal',
    },
  ];
  return fonts;
}

/** The card's palette, read from the @theme block like every other colour. */
const YELLOW = colourToken('yellow');
const INK = colourToken('ink');
const FOREST = colourToken('forest');

const PADDING = 72;
/** How much of the width the leaf takes. The title gets the rest. */
const LEAF_WIDTH = 420;
const TEXT_WIDTH = OG_WIDTH - LEAF_WIDTH - PADDING * 2;

/**
 * The sizes a title may be set at, largest first, and how many lines it may
 * take. Three lines of the largest size and the wordmark still leave air
 * inside the padding; a fourth would crowd the card.
 */
const TITLE_SIZES = [76, 68, 60, 52, 46, 40] as const;
const TITLE_MAX_LINES = 3;
const TITLE_LINE_HEIGHT = 1.25;

/** The line along the bottom. Smaller than any title size, and never wraps. */
const WORDMARK_SIZE = 34;

/** The least air between the last line of a title and the wordmark. */
const WORDMARK_GAP = 36;

/**
 * The marker the measuring pass puts after each chunk, and the colour it is
 * painted. satori lays a white backdrop under every element it draws, so the
 * markers are found by their colour as well as their size.
 */
const MARKER = { size: 2, colour: colourToken('leaf') };

/**
 * The leaf, as its own little SVG document for satori to place as an image.
 *
 * It is the hero's leaf on the hero's own background: a forest blade with the
 * yellow midrib drawn up it, which is what LeafFrame renders on a yellow band.
 * It is drawn taller than the card and pushed off the bottom right, so the
 * card shows a piece of the leaf rather than a small whole one floating in
 * the corner.
 */
function leafSvg(): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LEAF_VIEWBOX}">` +
    `<path d="${LEAF_OUTLINE}" fill="${FOREST}"/>` +
    `<path d="${LEAF_STEM}" fill="none" stroke="${FOREST}" stroke-width="${LEAF_STEM_WIDTH}" stroke-linecap="round"/>` +
    `<path d="${LEAF_MIDRIB}" fill="none" stroke="${YELLOW}" stroke-width="${LEAF_MIDRIB_WIDTH}" stroke-linecap="round"/>` +
    '</svg>';

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/** The leaf's own 5:6, so it is never stretched. */
const LEAF_HEIGHT = Math.round((LEAF_WIDTH * LEAF_VIEWBOX_HEIGHT) / LEAF_VIEWBOX_WIDTH);

/**
 * How wide each piece of text is, at `REFERENCE_SIZE`, measured by laying it
 * out with the real font rather than counted in characters.
 *
 * satori is asked to lay every chunk out in its own row, each followed by a
 * two-pixel marker. Where the marker lands is where the text ended, so one
 * render measures every chunk at once — and a title's width is the sum of its
 * chunks', which a check against whole lines puts within two parts in a
 * thousand.
 *
 * The widths are cached across cards: the fourteen titles share most of their
 * words, so after the first card almost nothing needs measuring again.
 */
const widths = new Map<string, number>();

async function measure(chunks: string[]): Promise<void> {
  const unmeasured = [...new Set(chunks)].filter((chunk) => !widths.has(chunk));
  if (unmeasured.length === 0) return;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
          fontFamily: FONT_FAMILY,
          fontSize: REFERENCE_SIZE,
        },
        children: unmeasured.map((chunk) => ({
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'flex-start' },
            children: [
              {
                type: 'div',
                props: { style: { display: 'flex', whiteSpace: 'pre' }, children: chunk },
              },
              {
                type: 'div',
                props: {
                  style: {
                    width: MARKER.size,
                    height: MARKER.size,
                    backgroundColor: MARKER.colour,
                    flexShrink: 0,
                  },
                },
              },
            ],
          },
        })),
      },
    },
    {
      // Room for any single chunk to lay out without wrapping.
      width: OG_WIDTH * 20,
      height: (unmeasured.length + 1) * REFERENCE_SIZE * 2,
      fonts: loadFonts(),
    },
  );

  const marker = new RegExp(
    `<rect x="(-?[\\d.]+)" y="[\\d.-]+" width="${MARKER.size}" height="${MARKER.size}" fill="${MARKER.colour}"`,
    'g',
  );
  const markers = [...svg.matchAll(marker)];
  if (markers.length !== unmeasured.length) {
    throw new Error(
      `measured ${markers.length} chunks of ${unmeasured.length}: satori's output has changed shape`,
    );
  }

  unmeasured.forEach((chunk, index) => {
    widths.set(chunk, Number(markers[index]?.[1]));
  });
}

/**
 * The column a title is set in: everything left of the leaf, and how much of
 * it a title may use. Exported so a test can check a real title against the
 * real column rather than against a number copied out of here.
 */
export const TITLE_COLUMN = {
  width: TEXT_WIDTH,
  maxLines: TITLE_MAX_LINES,
  sizes: TITLE_SIZES,
} as const;

/** The width of one piece of text at `REFERENCE_SIZE`, measured with the font. */
export async function measureText(text: string): Promise<number> {
  await measure([text]);
  return widths.get(text) ?? 0;
}

/** The title, broken into lines and sized to fit beside the leaf. */
export async function layoutTitle(title: string, locale: Locale): Promise<TitleFit> {
  const language = localeTags[locale];
  await measure(measurableParts(wordChunks(title, language)));

  return fitTitle({
    text: title,
    locale: language,
    widthAt: (chunk) => widths.get(chunk) ?? 0,
    maxWidth: TITLE_COLUMN.width,
    maxLines: TITLE_COLUMN.maxLines,
    sizes: TITLE_COLUMN.sizes,
  });
}

export interface OgCard {
  /** The page's own heading, in the page's language: the h1 it shows. */
  title: string;
  /**
   * The line along the bottom: the team and the university it belongs to,
   * from the string table, so neither name is typed here.
   */
  wordmark: string;
  locale: Locale;
}

/**
 * One card, as PNG bytes.
 *
 * An ArrayBuffer rather than the Buffer resvg hands back, because that is what
 * `new Response(...)` takes without a cast. The copy is a few hundred KB once
 * per card at build time.
 */
export async function renderOgImage({
  title,
  wordmark,
  locale,
}: OgCard): Promise<ArrayBuffer> {
  const { lines, fontSize } = await layoutTitle(title, locale);

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          width: '100%',
          height: '100%',
          backgroundColor: YELLOW,
          fontFamily: FONT_FAMILY,
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                padding: PADDING,
                /*
                 * satori measures a box by its content, so the padding is
                 * added to these rather than taken out of them: the column
                 * is the card less its own margins, and the wordmark sits on
                 * the last line of it rather than off the bottom edge.
                 */
                width: TEXT_WIDTH,
                height: OG_HEIGHT - PADDING * 2,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    lang: locale,
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      flexGrow: 1,
                      color: INK,
                      fontSize,
                      lineHeight: TITLE_LINE_HEIGHT,
                      letterSpacing: '-0.01em',
                    },
                    /*
                     * One div per line. The breaks were decided in og-text.ts
                     * with ICU's Thai dictionary, so they fall between words;
                     * letting satori wrap would leave a Thai title either
                     * unbroken and across the leaf, or broken wherever the
                     * run happened to end.
                     */
                    children: lines.map((line) => ({
                      type: 'div',
                      props: { style: { display: 'flex' }, children: line },
                    })),
                  },
                },
                {
                  type: 'div',
                  props: {
                    lang: locale,
                    style: {
                      display: 'flex',
                      marginTop: WORDMARK_GAP,
                      color: FOREST,
                      fontSize: WORDMARK_SIZE,
                    },
                    children: wordmark,
                  },
                },
              ],
            },
          },
          {
            type: 'img',
            props: {
              src: leafSvg(),
              width: LEAF_WIDTH,
              height: LEAF_HEIGHT,
              style: {
                position: 'absolute',
                right: -40,
                bottom: -90,
              },
            },
          },
        ],
      },
    },
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: loadFonts() },
  );

  const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } })
    .render()
    .asPng();

  const bytes = new ArrayBuffer(png.byteLength);
  new Uint8Array(bytes).set(png);
  return bytes;
}
