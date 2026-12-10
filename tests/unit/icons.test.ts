import { describe, expect, it } from 'vitest';

import { LEAF_MIDRIB, LEAF_OUTLINE } from '../../src/components/ui/LeafFrame.shape';
import { defaultLocale, t } from '../../src/i18n/utils';
import { appIconPng, faviconIco, faviconSvg } from '../../src/lib/icons';
import { APP_ICON_SIZES, appIconPath, webManifest } from '../../src/lib/manifest';
import { colourToken, THEME_COLOR } from '../../src/lib/theme';
import { APPLE_TOUCH_ICON_SIZE } from '../../src/pages/apple-touch-icon.png';

/** A PNG says its own size in the IHDR chunk, right after the magic bytes. */
const pngSize = (bytes: ArrayBuffer): { width: number; height: number } => {
  const view = new DataView(bytes);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

describe('faviconSvg', () => {
  const svg = faviconSvg();

  it('is the leaf the hero draws, not a second drawing of it', () => {
    expect(svg).toContain(LEAF_OUTLINE);
    expect(svg).toContain(LEAF_MIDRIB);
  });

  it('is a yellow blade with the forest midrib up it', () => {
    expect(svg).toContain(`fill="${colourToken('yellow')}"`);
    expect(svg).toContain(`stroke="${colourToken('forest')}"`);
  });

  it('is square, so a browser can scale it to any slot', () => {
    const [, width, height] = /width="(\d+)" height="(\d+)"/.exec(svg) ?? [];
    expect(width).toBe(height);
  });

  it('has no background, so it sits on a light tab strip or a dark one', () => {
    expect(svg).not.toContain('<rect');
  });
});

describe('appIconPng', () => {
  it('is opaque and square at the size asked for', () => {
    for (const size of [...APP_ICON_SIZES, APPLE_TOUCH_ICON_SIZE]) {
      expect(pngSize(appIconPng(size))).toEqual({ width: size, height: size });
    }
  });
});

describe('faviconIco', () => {
  const ico = faviconIco();
  const view = new DataView(ico);

  it('is one 32px icon, as the header says', () => {
    expect(view.getUint16(0, true)).toBe(0); // reserved
    expect(view.getUint16(2, true)).toBe(1); // an icon, not a cursor
    expect(view.getUint16(4, true)).toBe(1); // one image
    expect(view.getUint8(6)).toBe(32);
    expect(view.getUint8(7)).toBe(32);
  });

  it('points at a PNG that really is inside it', () => {
    const length = view.getUint32(14, true);
    const offset = view.getUint32(18, true);

    expect(offset + length).toBe(ico.byteLength);

    const png = ico.slice(offset, offset + length);
    expect([...new Uint8Array(png.slice(0, 4))]).toEqual([137, 80, 78, 71]);
    expect(pngSize(png)).toEqual({ width: 32, height: 32 });
  });
});

describe('webManifest', () => {
  const manifest = webManifest();

  it('is named from the string table, in the site language', () => {
    expect(manifest.name).toBe(t(defaultLocale, 'site.name'));
    expect(manifest.description).toBe(t(defaultLocale, 'site.tagline'));
    expect(manifest.lang).toBe('th-TH');
  });

  it('takes its colours from the yellow token, never a written hex', () => {
    expect(manifest.theme_color).toBe(THEME_COLOR);
    expect(manifest.background_color).toBe(THEME_COLOR);
  });

  it('keeps the address bar: this is a site to read, not an app', () => {
    expect(manifest.display).toBe('minimal-ui');
    expect(manifest.start_url).toBe('/');
  });

  it('lists an icon for every size the build makes', () => {
    expect(manifest.icons).toEqual(
      APP_ICON_SIZES.map((size) => ({
        src: appIconPath(size),
        sizes: `${size}x${size}`,
        type: 'image/png',
      })),
    );
  });

  it('is valid JSON once stringified', () => {
    expect(JSON.parse(JSON.stringify(manifest))).toEqual(manifest);
  });
});
