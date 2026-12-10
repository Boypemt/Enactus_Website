import { describe, expect, it } from 'vitest';

import { alternatingTones } from '../../src/lib/bands';

describe('alternating band tones', () => {
  it('alternates along the list, starting where it is told to', () => {
    const toneOf = alternatingTones(['one', 'two', 'three', 'four']);

    expect(['one', 'two', 'three', 'four'].map(toneOf)).toEqual([
      'mist',
      'paper',
      'mist',
      'paper',
    ]);
  });

  it('starts on paper when asked to', () => {
    const toneOf = alternatingTones(['one', 'two'], 'paper');

    expect(toneOf('one')).toBe('paper');
    expect(toneOf('two')).toBe('mist');
  });

  /**
   * The point of the helper: with the optional band left out, the two bands
   * that end up next to each other still differ.
   */
  it('keeps neighbours apart when an optional band is missing', () => {
    const withResults = alternatingTones([
      'facts',
      'problem',
      'approach',
      'community',
      'results',
      'recognition',
    ]);
    const without = alternatingTones([
      'facts',
      'problem',
      'approach',
      'community',
      'recognition',
    ]);

    expect(withResults('community')).not.toBe(withResults('results'));
    expect(withResults('results')).not.toBe(withResults('recognition'));
    expect(without('community')).not.toBe(without('recognition'));
  });

  it('answers for a band that is not in the list, because nothing shows it', () => {
    const toneOf = alternatingTones(['facts', 'problem']);

    expect(toneOf('photos')).toBe('mist');
  });

  it('has an answer for an empty page', () => {
    expect(alternatingTones([])('anything')).toBe('mist');
  });
});
