import { describe, expect, it } from 'vitest';

import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import { defaultLocale, getLocale, isLocale, locales, t } from '../../src/i18n/utils';

describe('i18n', () => {
  it('defaults to Thai, which is the site at /', () => {
    expect(defaultLocale).toBe('th');
    expect(locales).toEqual(['th', 'en']);
  });

  it('has the same keys in both tables', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(th).sort());
  });

  it('has no empty string in either table', () => {
    for (const table of [th, en]) {
      for (const [key, value] of Object.entries(table)) {
        expect(value.trim(), key).not.toBe('');
      }
    }
  });

  it('looks a string up per locale', () => {
    expect(t('th', 'a11y.newTab')).toBe('(เปิดหน้าต่างใหม่)');
    expect(t('en', 'a11y.newTab')).toBe('(opens in a new tab)');
  });

  it('recognises only the two locales', () => {
    expect(isLocale('th')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it('falls back to Thai while routing is not configured', () => {
    expect(getLocale({ currentLocale: undefined })).toBe('th');
    expect(getLocale({})).toBe('th');
    expect(getLocale({ currentLocale: 'en' })).toBe('en');
  });
});
