import { describe, expect, it } from 'vitest';

import { cx, variants } from '../../src/lib/cx';

describe('cx', () => {
  it('joins class names with a single space', () => {
    expect(cx('a', 'b', 'c')).toBe('a b c');
  });

  it('drops falsy values, so a conditional class can be inlined', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('collapses whitespace inside a value', () => {
    expect(cx('  a   b  ', '\n c \t')).toBe('a b c');
  });

  it('returns undefined when nothing is left, so Astro omits the attribute', () => {
    expect(cx()).toBeUndefined();
    expect(cx(false, null, undefined, '   ')).toBeUndefined();
  });

  it('keeps the caller class last, which is the order components use', () => {
    expect(cx('base', 'variant', 'from-caller')).toBe('base variant from-caller');
  });
});

describe('variants', () => {
  const tone = variants({
    paper: 'bg-paper text-ink',
    mist: 'bg-mist text-ink',
    forest: 'on-dark bg-forest text-paper',
  });

  it('looks a variant up by name', () => {
    expect(tone('mist')).toBe('bg-mist text-ink');
  });

  it('exposes every key in declaration order', () => {
    expect(tone.keys).toEqual(['paper', 'mist', 'forest']);
  });

  it('exposes the map, so the styleguide can show name and classes', () => {
    expect(tone.map.forest).toBe('on-dark bg-forest text-paper');
  });

  it('rejects a variant that does not exist', () => {
    // @ts-expect-error 'cream' is not a key of the map
    expect(() => tone('cream')).not.toThrow();
  });

  it('composes with cx, which is how components use it', () => {
    expect(cx('rounded-media', tone('paper'), 'mt-4')).toBe(
      'rounded-media bg-paper text-ink mt-4',
    );
  });
});
