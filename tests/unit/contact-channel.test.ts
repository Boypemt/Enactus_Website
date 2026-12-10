/**
 * The contact row: one tap target per channel, words that say what tapping it
 * does, and the English bits marked as English on the Thai page.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import ContactChannel from '../../src/components/sections/ContactChannel.astro';
import type { SocialLinks } from '../../src/data/site';
import th from '../../src/i18n/th.json';
import type { Locale } from '../../src/i18n/utils';
import { channelRows, emailRow, phoneRow } from '../../src/lib/channels';

const container = await AstroContainer.create();

const ALL: SocialLinks = {
  facebook: 'https://www.facebook.com/example-team',
  instagram: '',
  line: '',
  email: 'team@example.org',
};

const url = (locale: Locale): string =>
  locale === 'th' ? 'https://example.com/contact' : 'https://example.com/en/contact';

const render = async (row: unknown, locale: Locale = 'th'): Promise<string> =>
  container.renderToString(ContactChannel, {
    props: { row },
    request: new Request(url(locale)),
  });

describe('ContactChannel', () => {
  it('shows the name, the handle and the button', async () => {
    const [facebook] = channelRows('th', ALL);
    const html = await render(facebook);

    expect(html).toContain('Facebook');
    expect(html).toContain('facebook.com/example-team');
    expect(html).toContain('https://www.facebook.com/example-team');
    expect(html).toContain(th['channels.open']);
  });

  it('is one tab stop: the button is the only link in the row', async () => {
    const [facebook] = channelRows('th', ALL);
    expect((await render(facebook)).match(/<a\b/g) ?? []).toHaveLength(1);
  });

  it('opens an account in a new tab, and says so', async () => {
    const [facebook] = channelRows('th', ALL);
    const html = await render(facebook);

    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener"');
    expect(html).toContain(th['a11y.newTab']);
  });

  it('writes "เปิด Facebook" with a space, and marks the name as English', async () => {
    const [facebook] = channelRows('th', ALL);
    const html = await render(facebook);

    expect(html).toMatch(
      new RegExp(`${th['channels.open']}\\s+<span lang="en">Facebook</span>`),
    );
  });

  it('hands an address to the mail app instead of a new tab', async () => {
    const html = await render(emailRow('team@example.org', 'th'));

    expect(html).toContain('href="mailto:team@example.org"');
    expect(html).toContain(th['channels.email.action']);
    expect(html).not.toContain('target="_blank"');
    expect(html).not.toContain(th['a11y.newTab']);
  });

  it('dials a number with the separators taken out, and shows it as published', async () => {
    const html = await render(phoneRow('082-542-9462', 'th'));

    expect(html).toContain('href="tel:0825429462"');
    expect(html).toContain('082-542-9462');
    expect(html).toContain(th['channels.phone']);
    expect(html).toContain(th['channels.phone.action']);
  });

  it('marks no Thai word as English', async () => {
    const html = await render(emailRow('team@example.org', 'th'));
    // The address is English; "อีเมล" and "ส่งอีเมล" are not.
    expect(html).not.toMatch(new RegExp(`lang="en"[^>]*>${th['channels.email']}`));
  });

  it('leaves the lang attribute off the English page, where it is the page language', async () => {
    const [facebook] = channelRows('en', ALL);
    expect(await render(facebook, 'en')).not.toContain('lang="en"');
  });

  it('gives the button a tap target of at least 48px', async () => {
    const [facebook] = channelRows('th', ALL);
    // min-h-12 is 3rem, and the root font-size is 18px, so 54px.
    expect(await render(facebook)).toContain('min-h-12');
  });

  it('stacks the words and the button until lg, so the label cannot wrap', async () => {
    const [facebook] = channelRows('th', ALL);
    const html = await render(facebook);

    expect(html).toContain('flex-col');
    expect(html).toContain('lg:flex-row');
    expect(html).not.toContain('md:flex-row');
  });

  it('marks the icon decorative, since the label says what the channel is', async () => {
    const [facebook] = channelRows('th', ALL);
    expect(await render(facebook)).toContain('aria-hidden="true"');
  });

  it('is a row and not a card: no border, no shadow', async () => {
    const [facebook] = channelRows('th', ALL);
    const html = await render(facebook);

    expect(html).not.toContain('rounded-media');
    expect(html).not.toContain('shadow');
  });
});
