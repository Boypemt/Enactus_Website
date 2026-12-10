/**
 * The href builders: the two schemes a phone has to understand, and the short
 * form of a URL that a channel row shows beside its name.
 */
import { describe, expect, it } from 'vitest';

import { site } from '../../src/data/site';
import { mailtoHref, readableUrl, telHref } from '../../src/lib/links';

describe('mailtoHref', () => {
  it('writes the scheme a mail app answers', () => {
    expect(mailtoHref('contact@rakkaew.org')).toBe('mailto:contact@rakkaew.org');
  });

  it('trims an address that was pasted with a space on it', () => {
    expect(mailtoHref(' contact@rakkaew.org ')).toBe('mailto:contact@rakkaew.org');
  });
});

describe('telHref', () => {
  it('dials the number docs/CONTENT.md gives, with the separators taken out', () => {
    expect(telHref('082-542-9462')).toBe('tel:0825429462');
  });

  it('keeps a leading + so an international number still dials', () => {
    expect(telHref('+66 82 542 9462')).toBe('tel:+66825429462');
  });

  it('leaves a Thai local number local, rather than rewriting it as +66', () => {
    expect(telHref('082-542-9462')).not.toContain('+66');
    expect(telHref('082-542-9462')).toContain('tel:0');
  });

  it('builds a working link for every partner phone number in the data', () => {
    for (const partner of site.partners) {
      if (partner.phone === '') continue;
      expect(telHref(partner.phone), partner.name.en).toMatch(/^tel:\+?\d{9,}$/);
    }
  });
});

describe('readableUrl', () => {
  it('drops the scheme, the www and the trailing slash', () => {
    expect(readableUrl('https://www.facebook.com/enactuscmu/')).toBe(
      'facebook.com/enactuscmu',
    );
  });

  it('keeps a host that has no path', () => {
    expect(readableUrl('https://lin.ee')).toBe('lin.ee');
  });

  it('keeps the path of a short link', () => {
    expect(readableUrl('https://lin.ee/aBc123')).toBe('lin.ee/aBc123');
  });

  it('drops a query string, which says nothing about where the link goes', () => {
    expect(readableUrl('https://www.instagram.com/team/?hl=th')).toBe(
      'instagram.com/team',
    );
  });

  it('hands back anything that is not a URL unchanged', () => {
    expect(readableUrl('enactus cmu')).toBe('enactus cmu');
  });
});
