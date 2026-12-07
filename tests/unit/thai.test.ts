import { describe, expect, it } from 'vitest';

import {
  WORD_JOINER,
  hasWordJoiner,
  keepTogether,
  stripWordJoiners,
} from '../../src/lib/thai';

describe('WORD_JOINER', () => {
  it('is U+2060 and is zero width', () => {
    expect(WORD_JOINER).toBe('\u2060');
    expect(WORD_JOINER.codePointAt(0)).toBe(0x2060);
    expect(WORD_JOINER).not.toBe(' ');
  });
});

describe('keepTogether', () => {
  it('joins the parts of a compound word with the joiner', () => {
    expect(keepTogether('สิ่ง', 'แวดล้อม')).toBe(`สิ่ง${WORD_JOINER}แวดล้อม`);
  });

  it('adds no visible characters', () => {
    const joined = keepTogether('สิ่ง', 'แวดล้อม');
    expect(stripWordJoiners(joined)).toBe('สิ่งแวดล้อม');
    expect(joined).not.toContain(' ');
  });

  it('handles more than two parts', () => {
    expect(stripWordJoiners(keepTogether('ผู้', 'ใหญ่', 'บ้าน'))).toBe('ผู้ใหญ่บ้าน');
    expect(keepTogether('ก', 'ข', 'ค')).toBe(`ก${WORD_JOINER}ข${WORD_JOINER}ค`);
  });

  it('returns a single part unchanged, with no trailing joiner', () => {
    expect(keepTogether('ชุมชน')).toBe('ชุมชน');
    expect(hasWordJoiner(keepTogether('ชุมชน'))).toBe(false);
  });

  it('returns an empty string when given nothing', () => {
    expect(keepTogether()).toBe('');
  });

  it('drops empty parts rather than leaving a stray joiner', () => {
    expect(keepTogether('สิ่ง', '', 'แวดล้อม')).toBe(`สิ่ง${WORD_JOINER}แวดล้อม`);
    expect(keepTogether('', 'ชุมชน', '')).toBe('ชุมชน');
    expect(keepTogether('', '')).toBe('');
  });

  it('leaves a deliberate space inside a part alone', () => {
    expect(keepTogether('Enactus CMU', 'มช.')).toBe(`Enactus CMU${WORD_JOINER}มช.`);
  });

  it('works for Latin text too', () => {
    expect(keepTogether('Enactus', 'CMU')).toBe(`Enactus${WORD_JOINER}CMU`);
  });
});

describe('hasWordJoiner', () => {
  it('finds a joiner, and says no when there is none', () => {
    expect(hasWordJoiner(keepTogether('สิ่ง', 'แวดล้อม'))).toBe(true);
    expect(hasWordJoiner('สิ่งแวดล้อม')).toBe(false);
    expect(hasWordJoiner('')).toBe(false);
  });
});

describe('stripWordJoiners', () => {
  it('removes every joiner, for titles, slugs and aria-labels', () => {
    expect(stripWordJoiners(keepTogether('ผู้', 'ใหญ่', 'บ้าน'))).toBe('ผู้ใหญ่บ้าน');
  });

  it('leaves a string without joiners untouched', () => {
    expect(stripWordJoiners('ชุมชน')).toBe('ชุมชน');
    expect(stripWordJoiners('')).toBe('');
  });

  it('round-trips with keepTogether', () => {
    const parts = ['ใช้ธุรกิจสร้างรายได้ให้', 'ชุมชน'];
    expect(stripWordJoiners(keepTogether(...parts))).toBe(parts.join(''));
  });
});
