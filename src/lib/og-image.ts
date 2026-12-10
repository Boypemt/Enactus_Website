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
import { colourToken } from './theme';
import { OG_HEIGHT, OG_WIDTH } from './og';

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
 * How big the title is set, by how much of it there is.
 *
 * Thai does not put spaces between words, so a long Thai title has nowhere to
 * break and would simply run off the card. Stepping the size down instead
 * keeps every title inside the text column. The thresholds are in characters
 * because that is what the caller has; they were set by rendering the real
 * titles and the longest project name.
 */
export function titleSize(title: string): number {
  if (title.length <= 18) return 76;
  if (title.length <= 32) return 60;
  if (title.length <= 52) return 48;
  return 40;
}

export interface OgCard {
  /** The page's own title, in the page's language. */
  title: string;
  /** The wordmark along the bottom: `site.name`, so it is never typed here. */
  siteName: string;
  locale: Locale;
}

/**
 * The line along the bottom, or nothing.
 *
 * The home page's title *is* the wordmark, and a card reading "Enactus CMU"
 * twice looks like a mistake. It is the same reason BaseLayout does not write
 * "Enactus CMU — Enactus CMU" in the <title>.
 */
export function wordmarkFor({ title, siteName }: OgCard): string | undefined {
  return title === siteName ? undefined : siteName;
}

/**
 * One card, as PNG bytes.
 *
 * An ArrayBuffer rather than the Buffer resvg hands back, because that is what
 * `new Response(...)` takes without a cast. The copy is a few hundred KB once
 * per card at build time.
 */
export async function renderOgImage(card: OgCard): Promise<ArrayBuffer> {
  const { title, locale } = card;
  const wordmark = wordmarkFor(card);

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
              lang: locale,
              style: {
                display: 'flex',
                alignItems: 'center',
                padding: PADDING,
                width: TEXT_WIDTH + PADDING * 2,
                height: '100%',
                color: INK,
                fontSize: titleSize(title),
                lineHeight: 1.3,
                letterSpacing: '-0.01em',
              },
              children: title,
            },
          },
          ...(wordmark === undefined
            ? []
            : [
                {
                  type: 'div',
                  props: {
                    style: {
                      position: 'absolute',
                      left: PADDING,
                      bottom: PADDING,
                      display: 'flex',
                      color: FOREST,
                      fontSize: 34,
                    },
                    children: wordmark,
                  },
                },
              ]),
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
