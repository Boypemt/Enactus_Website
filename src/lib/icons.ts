/**
 * The site's icons: the tab favicon, the home-screen icons and the .ico that
 * old browsers ask for without being told to.
 *
 * All of them are the same leaf the hero draws, read from
 * LeafFrame.shape.ts and coloured from the tokens, so there is no second
 * drawing of the mark to keep in step — and, under CLAUDE.md golden rule 7,
 * no redrawing of the Enactus logo, which is a trademark and belongs only in
 * the official files.
 *
 * The leaf is drawn without its petiole. The stem is a 1.3-unit stroke on a
 * 100-unit grid: a fifth of a pixel at 16px, which is nothing, and the leaf
 * reads better as a blade alone at that size.
 */
import { Resvg } from '@resvg/resvg-js';

import {
  LEAF_MIDRIB,
  LEAF_OUTLINE,
  LEAF_VIEWBOX_HEIGHT,
  LEAF_VIEWBOX_WIDTH,
} from '../components/ui/LeafFrame.shape';
import { colourToken } from './theme';

const YELLOW = colourToken('yellow');
const FOREST = colourToken('forest');

/** The blade's own box inside the 100 x 120 grid, from LeafFrame.shape.ts. */
const BLADE = { x: 16.2, y: 5, width: 66, height: 96.9 };

/**
 * The midrib at icon sizes. The hero draws it at 0.9 units, which is a third
 * of a pixel on a 16px favicon — invisible. At 6 it is about a pixel there and
 * still a line rather than a stripe on a 512px home-screen icon.
 */
const MIDRIB_WIDTH = 6;

/** How much of the icon's box the leaf fills, leaving a little air. */
const FILL = 0.84;

/**
 * The leaf centred in a square, as SVG.
 *
 * `background` is for the icons that are composited onto something — iOS
 * draws a home-screen icon on an opaque tile and turns transparency black —
 * while the tab favicon has none, so it sits on whatever the browser's own
 * chrome is.
 */
export function leafIconSvg({
  size,
  background,
  blade,
  midrib,
}: {
  size: number;
  background?: string;
  blade: string;
  midrib: string;
}): string {
  const scale = (size * FILL) / Math.max(BLADE.width, BLADE.height);
  const x = (size - BLADE.width * scale) / 2 - BLADE.x * scale;
  const y = (size - BLADE.height * scale) / 2 - BLADE.y * scale;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    (background === undefined
      ? ''
      : `<rect width="${size}" height="${size}" fill="${background}"/>`) +
    `<g transform="translate(${round(x)} ${round(y)}) scale(${round(scale)})">` +
    `<path d="${LEAF_OUTLINE}" fill="${blade}"/>` +
    `<path d="${LEAF_MIDRIB}" fill="none" stroke="${midrib}" stroke-width="${MIDRIB_WIDTH}" stroke-linecap="round"/>` +
    '</g></svg>'
  );
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * The tab icon: a yellow blade with the forest midrib up it, on no background
 * at all, so it works on a light tab strip and a dark one alike.
 */
export function faviconSvg(): string {
  return leafIconSvg({
    size: Math.max(LEAF_VIEWBOX_WIDTH, LEAF_VIEWBOX_HEIGHT),
    blade: YELLOW,
    midrib: FOREST,
  });
}

/**
 * A home-screen icon: the same leaf on a yellow tile, forest this time,
 * because the tile is the brand colour and a yellow leaf on it would vanish.
 * It is the pairing LeafFrame already draws on a yellow band.
 */
export function appIconPng(size: number): ArrayBuffer {
  const svg = leafIconSvg({
    size,
    background: YELLOW,
    blade: FOREST,
    midrib: YELLOW,
  });

  return toArrayBuffer(
    new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng(),
  );
}

/**
 * The 32px favicon.ico, for a browser that asks for `/favicon.ico` before it
 * has read any markup.
 *
 * An .ico is a six-byte header, one sixteen-byte directory entry per image,
 * and then the images. Since Windows Vista an entry may hold a whole PNG
 * instead of a bitmap, which every browser that still wants an .ico supports,
 * so this writes the PNG resvg already produced rather than a DIB.
 */
export function faviconIco(): ArrayBuffer {
  const size = 32;
  const png = new Uint8Array(
    new Resvg(faviconSvg(), { fitTo: { mode: 'width', value: size } }).render().asPng(),
  );

  const HEADER = 6;
  const ENTRY = 16;
  const ico = new Uint8Array(HEADER + ENTRY + png.byteLength);
  const view = new DataView(ico.buffer);

  view.setUint16(2, 1, true); // 1 = icon, not cursor
  view.setUint16(4, 1, true); // one image
  ico[HEADER] = size; // width, 0 meaning 256
  ico[HEADER + 1] = size; // height
  view.setUint16(HEADER + 4, 1, true); // colour planes
  view.setUint16(HEADER + 6, 32, true); // bits per pixel
  view.setUint32(HEADER + 8, png.byteLength, true);
  view.setUint32(HEADER + 12, HEADER + ENTRY, true); // where the PNG starts
  ico.set(png, HEADER + ENTRY);

  return toArrayBuffer(ico);
}

/** What `new Response(...)` takes without a cast. */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}
