/**
 * The few token values that have to leave CSS and become plain strings,
 * because an HTML attribute cannot hold a `var()`.
 *
 * Today that is one thing: `<meta name="theme-color">`, which tints the
 * browser's own chrome on Android. It is read out of src/styles/global.css at
 * build time rather than written twice, so changing --color-yellow — which
 * docs/CONTENT_GAPS.md item 2 says will happen as soon as the team supplies
 * the official logo — changes the meta tag too.
 *
 * It throws when a token is missing instead of falling back to a literal. A
 * wrong colour in the browser chrome is a small bug; a hex quietly hard-coded
 * in two places is the thing CLAUDE.md golden rule 4 exists to prevent.
 */
import fs from 'node:fs';
import path from 'node:path';

import { parseTokens, tokensInGroup } from './tokens';

const GLOBAL_CSS = 'src/styles/global.css';

function colourToken(shortName: string): string {
  const css = fs.readFileSync(path.join(process.cwd(), GLOBAL_CSS), 'utf8');
  const token = tokensInGroup(parseTokens(css), 'color').find(
    (candidate) => candidate.shortName === shortName,
  );

  if (!token) {
    throw new Error(
      `${GLOBAL_CSS} has no --color-${shortName} token in its @theme block`,
    );
  }
  return token.value;
}

/**
 * Yellow, as docs/DESIGN_SYSTEM.md specifies for the browser chrome: the hero
 * is a yellow field, so the bar above it matching is what makes the page look
 * like one surface rather than two.
 */
export const THEME_COLOR = colourToken('yellow');
