import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  extractRuleBlock,
  extractThemeBlock,
  parseRule,
  parseTokens,
  tokensInGroup,
  typeScale,
} from '../../src/lib/tokens';

const GLOBAL_CSS = fs.readFileSync(
  path.join(process.cwd(), 'src/styles/global.css'),
  'utf8',
);

describe('extractThemeBlock', () => {
  it('returns the body of the @theme block', () => {
    const body = extractThemeBlock('a{}\n@theme static {\n  --color-x: #fff;\n}\nb{}');
    expect(body).toContain('--color-x: #fff;');
    expect(body).not.toContain('b{}');
  });

  it('throws when there is no @theme block', () => {
    expect(() => extractThemeBlock('body { color: red }')).toThrow(/No @theme block/);
  });

  it('throws when the block is never closed', () => {
    expect(() => extractThemeBlock('@theme { --a: 1;')).toThrow(/not closed/);
  });
});

describe('parseTokens', () => {
  it('reads name and value, and drops comments', () => {
    const tokens = parseTokens(`@theme {
      /* a comment, and a --fake-token inside it */
      --color-leaf: #3d6b3f;
      --radius-control: 10px;
    }`);
    expect(tokens).toEqual([
      { name: '--color-leaf', shortName: 'leaf', value: '#3d6b3f' },
      { name: '--radius-control', shortName: 'control', value: '10px' },
    ]);
  });

  it('keeps a value containing commas and parens in one piece', () => {
    const tokens = parseTokens(`@theme {
      --text-h1: clamp(2.25rem, 5.5vw, 3.75rem);
      --shadow-lift: 0 1px 2px rgb(35 36 33 / 0.06), 0 4px 12px rgb(35 36 33 / 0.08);
    }`);
    expect(tokens[0].value).toBe('clamp(2.25rem, 5.5vw, 3.75rem)');
    expect(tokens[1].value).toBe(
      '0 1px 2px rgb(35 36 33 / 0.06), 0 4px 12px rgb(35 36 33 / 0.08)',
    );
  });

  it('collapses a value broken across lines', () => {
    const tokens = parseTokens(`@theme {
      --font-body:
        'Sarabun',
        system-ui;
    }`);
    expect(tokens[0].value).toBe("'Sarabun', system-ui");
  });

  it('tolerates a missing final semicolon', () => {
    expect(parseTokens('@theme { --color-ink: #232421 }')).toHaveLength(1);
  });
});

describe('the real stylesheet', () => {
  const tokens = parseTokens(GLOBAL_CSS);

  it('defines every colour token the design system names', () => {
    const names = tokensInGroup(tokens, 'color').map((token) => token.shortName);
    expect(names).toEqual(
      expect.arrayContaining([
        'yellow',
        'yellow-soft',
        'forest',
        'leaf',
        'ink',
        'ink-muted',
        'paper',
        'mist',
        'line',
      ]),
    );
  });

  it('gives every colour token a hex value', () => {
    for (const token of tokensInGroup(tokens, 'color')) {
      expect(token.value, token.name).toMatch(/^#[0-9a-f]{3,8}$/i);
    }
  });

  it('defines the radius and shadow tokens', () => {
    const names = tokens.map((token) => token.name);
    expect(names).toContain('--radius-control');
    expect(names).toContain('--radius-media');
    expect(names).toContain('--shadow-lift');
  });

  it('pairs every type scale step with a line height', () => {
    const scale = typeScale(tokens);
    expect(scale.map((step) => step.shortName)).toEqual([
      'body',
      'small',
      'lead',
      'h3',
      'h2',
      'h1',
    ]);
    for (const step of scale) {
      expect(step.lineHeight, step.name).not.toBeNull();
    }
  });

  it('keeps every heading line height at 1.2 or more, so Thai tone marks are not clipped', () => {
    for (const step of typeScale(tokens)) {
      expect(Number(step.lineHeight), step.name).toBeGreaterThanOrEqual(1.2);
    }
  });
});

describe('extractRuleBlock', () => {
  it('returns the body of the rule with that selector', () => {
    const body = extractRuleBlock(
      `a {}
:lang(en) {
  --text-body: 1rem;
}
b {}`,
      ':lang(en)',
    );
    expect(body.trim()).toBe('--text-body: 1rem;');
  });

  /** The prose above the rule in global.css names the selector it explains. */
  it('ignores the selector inside a comment', () => {
    const css = `/* :lang(en) is explained at length here */
:lang(en) { --text-body: 1rem; }`;
    expect(extractRuleBlock(css, ':lang(en)').trim()).toBe('--text-body: 1rem;');
  });

  it('throws when no rule uses that selector', () => {
    expect(() => extractRuleBlock('a { color: red }', ':lang(en)')).toThrow(
      'No :lang(en) rule found',
    );
  });
});

/**
 * Thai and English do not want the same leading. The @theme block holds the
 * Thai values, which is the site's default language, and this rule tightens
 * them for English. The English h1 line height is deliberately under the 1.2
 * floor the Thai scale keeps: English has nothing stacked above the line to
 * clip (see the comment on the rule in global.css).
 */
describe('the English type overrides', () => {
  const overrides = new Map(
    parseRule(GLOBAL_CSS, ':lang(en)').map((token) => [token.name, token.value]),
  );
  const thai = new Map(parseTokens(GLOBAL_CSS).map((token) => [token.name, token.value]));

  it('tighten the body and every heading line height', () => {
    for (const name of [
      '--text-body--line-height',
      '--text-h1--line-height',
      '--text-h2--line-height',
      '--text-h3--line-height',
    ]) {
      const english = Number(overrides.get(name));
      expect(english, name).toBeGreaterThan(0);
      expect(english, name).toBeLessThan(Number(thai.get(name)));
    }
  });

  it('start the h1 clamp lower than Thai does, and end it in the same place', () => {
    expect(overrides.get('--text-h1')).toBe('clamp(2rem, 5.5vw, 3.75rem)');
    expect(thai.get('--text-h1')).toBe('clamp(2.25rem, 5.5vw, 3.75rem)');
  });

  it('override nothing that already has the same value in both languages', () => {
    for (const [name, value] of overrides) {
      expect(value, name).not.toBe(thai.get(name));
    }
  });
});
