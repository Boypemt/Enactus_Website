/**
 * Read the design tokens straight out of src/styles/global.css.
 *
 * The styleguide has to show each token's real value, and CLAUDE.md golden
 * rule 4 says global.css is the only place a raw value may be written. So
 * rather than copying the hexes into a TypeScript file, where they would drift
 * the first time a token changes, the page parses the stylesheet at build time.
 * There is exactly one source of truth.
 */

export interface Token {
  /** The full custom property, e.g. `--color-leaf`. */
  name: string;
  /** The name without its group prefix, e.g. `leaf`. */
  shortName: string;
  /** The declared value, exactly as written in the stylesheet. */
  value: string;
}

/** Drop CSS comments, which may appear between declarations. */
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * What sits between the braces that open at `open`, found by matching braces
 * rather than with a regex, because a block can nest and a declaration can
 * carry parens.
 */
function blockBody(css: string, open: number, what: string): string {
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    else if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error(`The ${what} block is not closed`);
}

/** The body of the first `@theme` block. */
export function extractThemeBlock(css: string): string {
  const start = css.search(/@theme\b[^{]*\{/);
  if (start === -1) {
    throw new Error('No @theme block found in the stylesheet');
  }

  return blockBody(css, css.indexOf('{', start), '@theme');
}

/**
 * The body of the first rule written with this selector, e.g. `:lang(en)`.
 *
 * Comments go first, so the prose above a rule may name the selector — the
 * per-language block in global.css explains itself at length — without the
 * search landing in it.
 */
export function extractRuleBlock(css: string, selector: string): string {
  const clean = stripComments(css);
  const at = clean.indexOf(selector);
  if (at === -1) {
    throw new Error(`No ${selector} rule found in the stylesheet`);
  }

  const open = clean.indexOf('{', at);
  if (open === -1) {
    throw new Error(`The ${selector} rule has no body`);
  }
  return blockBody(clean, open, selector);
}

/**
 * Every custom property declared in one block body, in source order. Splits on
 * top-level semicolons, so a value containing `;` inside parens (a shadow, a
 * gradient) stays in one piece.
 */
function parseDeclarations(body: string): Token[] {
  const tokens: Token[] = [];

  let depth = 0;
  let current = '';
  const flush = (): void => {
    const declaration = current.trim();
    current = '';
    if (!declaration.startsWith('--')) return;

    const colon = declaration.indexOf(':');
    if (colon === -1) return;

    const name = declaration.slice(0, colon).trim();
    const value = declaration
      .slice(colon + 1)
      .trim()
      .replace(/\s+/g, ' ');
    if (value === '') return;

    tokens.push({ name, shortName: name.replace(/^--[a-z]+-/, ''), value });
  };

  for (const character of body) {
    if (character === '(') depth += 1;
    else if (character === ')') depth -= 1;

    if (character === ';' && depth === 0) {
      flush();
      continue;
    }
    current += character;
  }
  flush();

  return tokens;
}

/** Every custom property declared in the `@theme` block, in source order. */
export function parseTokens(css: string): Token[] {
  return parseDeclarations(stripComments(extractThemeBlock(css)));
}

/**
 * Every custom property one rule overrides, e.g. the English type scale in
 * `:lang(en)`. The styleguide shows those values rather than restating them.
 */
export function parseRule(css: string, selector: string): Token[] {
  return parseDeclarations(extractRuleBlock(css, selector));
}

/** The tokens of one group, e.g. `color` for every `--color-*`. */
export function tokensInGroup(tokens: Token[], group: string): Token[] {
  const prefix = `--${group}-`;
  return tokens.filter(
    (token) => token.name.startsWith(prefix) && !token.name.includes('--line-height'),
  );
}

/**
 * The type scale: each `--text-*` size paired with its `--text-*--line-height`.
 */
export interface TypeToken extends Token {
  lineHeight: string | null;
}

export function typeScale(tokens: Token[]): TypeToken[] {
  const byName = new Map(tokens.map((token) => [token.name, token.value]));
  return tokensInGroup(tokens, 'text').map((token) => ({
    ...token,
    lineHeight: byName.get(`${token.name}--line-height`) ?? null,
  }));
}
