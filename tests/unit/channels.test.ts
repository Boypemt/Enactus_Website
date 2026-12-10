/**
 * A channel as a row: its name, what it points at, and the words on its
 * button — in both languages, and with the English brand names marked as
 * English so a Thai page does not read them out in Thai.
 */
import { describe, expect, it } from 'vitest';

import { site, type SocialLinks } from '../../src/data/site';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import { channelRows, partnerRows, phoneRow } from '../../src/lib/channels';

const ALL: SocialLinks = {
  facebook: 'https://www.facebook.com/example-team/',
  instagram: 'https://www.instagram.com/example-team',
  line: 'https://lin.ee/aBc123',
  email: 'team@example.org',
};

describe('channelRows', () => {
  it('is empty while the team has given us no channel', () => {
    expect(
      channelRows('th', { facebook: '', instagram: '', line: '', email: '' }),
    ).toEqual([]);
  });

  it('keeps the order of src/data/site.ts, and only the channels with a value', () => {
    const rows = channelRows('th', { ...ALL, instagram: '' });
    expect(rows.map((row) => row.key)).toEqual(['facebook', 'line', 'email']);
  });

  it('names an account by its brand, and marks the name as English', () => {
    const [facebook] = channelRows('th', ALL);

    expect(facebook.label).toBe('Facebook');
    expect(facebook.labelLang).toBe('en');
    expect(facebook.detail).toBe('facebook.com/example-team');
    expect(facebook.href).toBe(ALL.facebook);
    expect(facebook.external).toBe(true);
  });

  it('says "เปิด Facebook" as a verb and a name, not as one string', () => {
    const [facebook] = channelRows('th', ALL);
    expect(facebook.action).toEqual({ verb: th['channels.open'], term: 'Facebook' });

    const [english] = channelRows('en', ALL);
    expect(english.action).toEqual({ verb: en['channels.open'], term: 'Facebook' });
  });

  it('translates the email label and sends the reader to their mail app', () => {
    const thai = channelRows('th', ALL).at(-1);
    const english = channelRows('en', ALL).at(-1);

    expect(thai?.label).toBe(th['channels.email']);
    expect(english?.label).toBe(en['channels.email']);
    // The address is the useful thing to read, so it is the detail line.
    expect(thai?.detail).toBe('team@example.org');
    expect(thai?.href).toBe('mailto:team@example.org');
    expect(thai?.action).toEqual({ verb: th['channels.email.action'] });
    // A mailto: opens a mail app rather than a tab.
    expect(thai?.external).toBe(false);
  });

  it('gives every row an icon, a label, a detail and a verb', () => {
    for (const locale of ['th', 'en'] as const) {
      for (const row of channelRows(locale, ALL)) {
        expect(row.icon, row.key).not.toBe('');
        expect(row.label.trim(), row.key).not.toBe('');
        expect(row.detail.trim(), row.key).not.toBe('');
        expect(row.action.verb.trim(), row.key).not.toBe('');
      }
    }
  });

  it('never marks an email label as English, because it is a translated word', () => {
    expect(channelRows('th', ALL).at(-1)?.labelLang).toBeUndefined();
  });
});

describe('phoneRow', () => {
  it('shows the number as it is published and dials it without separators', () => {
    const row = phoneRow('082-542-9462', 'th');

    expect(row.detail).toBe('082-542-9462');
    expect(row.href).toBe('tel:0825429462');
    expect(row.label).toBe(th['channels.phone']);
    expect(row.action).toEqual({ verb: th['channels.phone.action'] });
    expect(row.external).toBe(false);
  });
});

describe('partnerRows', () => {
  it('gives a partner only the details the data has for them', () => {
    for (const partner of site.partners) {
      const expected = [
        ...(partner.email === '' ? [] : ['email']),
        ...(partner.phone === '' ? [] : ['phone']),
      ];
      const keys = partnerRows(partner, 'th').map((row) => row.key);
      expect(keys, partner.name.en).toEqual(expected);
    }
  });

  it('leaves out a detail an organisation has not published', () => {
    const partner = {
      name: { th: 'องค์กร', en: 'An organisation' },
      url: 'https://example.org',
      email: 'hello@example.org',
      phone: '',
      sourceIds: [],
    };

    expect(partnerRows(partner, 'th').map((row) => row.key)).toEqual(['email']);
    expect(partnerRows({ ...partner, email: '' }, 'th')).toEqual([]);
  });

  it('builds links a phone can act on', () => {
    const partner = {
      name: { th: 'องค์กร', en: 'An organisation' },
      url: 'https://example.org',
      email: 'hello@example.org',
      // Written the way an organisation in Thailand prints it.
      phone: '082-542-9462',
      sourceIds: [],
    };
    const [email, phone] = partnerRows(partner, 'en');

    expect(email.href).toBe('mailto:hello@example.org');
    // Dialled without the separators, so a phone can act on it.
    expect(phone.href).toBe('tel:0825429462');
    expect(email.label).toBe(en['channels.email']);
    expect(phone.label).toBe(en['channels.phone']);
  });

  it('turns every detail in the live data into a link', () => {
    for (const partner of site.partners) {
      for (const row of partnerRows(partner, 'en')) {
        expect(row.href, `${partner.name.en} ${row.key}`).toMatch(/^(mailto|tel):/);
        expect(row.detail, `${partner.name.en} ${row.key}`).not.toBe('');
      }
    }
  });
});
