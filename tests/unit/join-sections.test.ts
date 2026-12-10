/**
 * The join page's four bands.
 *
 * The one worth most of the file is "how to apply": it has three states, and
 * the promise the page makes is that all three end in something the reader
 * can do. `joinCta` is tested on its own in join-cta.test.ts; here the
 * question is what each state renders.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import JoinFaq from '../../src/components/sections/JoinFaq.astro';
import JoinHowToApply from '../../src/components/sections/JoinHowToApply.astro';
import JoinLearn from '../../src/components/sections/JoinLearn.astro';
import JoinWhoCanJoin from '../../src/components/sections/JoinWhoCanJoin.astro';
import { join } from '../../src/data/join';
import { site, type SocialLinks } from '../../src/data/site';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import type { Locale } from '../../src/i18n/utils';
import { answeredFaq, joinCta } from '../../src/lib/join';
import { STACKED_GAP, sideHeadingRows, TOP_MARGIN } from './side-heading-rows';

const container = await AstroContainer.create();

const url = (locale: Locale): string =>
  locale === 'th' ? 'https://example.com/join' : 'https://example.com/en/join';

type Renderable = Parameters<AstroContainer['renderToString']>[0];

const render = async (
  Component: Renderable,
  locale: Locale,
  props: Record<string, unknown> = {},
): Promise<string> =>
  container.renderToString(Component, {
    props: { tone: 'mist', ...props },
    request: new Request(url(locale)),
  });

const CHANNELS: SocialLinks = {
  facebook: 'https://www.facebook.com/example-team',
  instagram: '',
  line: '',
  email: 'team@example.org',
};

/** The FAQ rows the page builds, without the sources it resolves. */
const faqItems = (locale: Locale): { q: string; a: string; sources: [] }[] =>
  answeredFaq(join.faq.items, locale).map((row) => ({
    q: row.q,
    a: row.a,
    sources: [],
  }));

describe('what you will do and learn', () => {
  it('lists the four lines from docs/CONTENT.md, in both languages', async () => {
    for (const locale of ['th', 'en'] as const) {
      const html = await render(JoinLearn, locale);
      for (const item of join.learn.items) {
        expect(html, item.text.en).toContain(item.text[locale]);
      }
      expect(html.match(/<li/g) ?? []).toHaveLength(4);
    }
  });

  it('is a list, so a screen reader counts the items first', async () => {
    expect(await render(JoinLearn, 'th')).toContain('<ul');
  });

  it('goes two across and never further', async () => {
    const html = await render(JoinLearn, 'th');
    const list = /<ul class="([^"]*)"/.exec(html)?.[1] ?? '';

    expect(list).toContain('md:grid-cols-2');
    // Three short lines in a 230px column is not a layout; the only
    // `grid-cols-3` on the page is SideHeading's own two-thirds split.
    expect(list).not.toMatch(/grid-cols-[34]/);
  });

  it('marks the icons decorative, since each line says it in words', async () => {
    expect(await render(JoinLearn, 'th')).toContain('aria-hidden="true"');
  });
});

describe('who can join', () => {
  it('renders nothing at all while the line has not been confirmed', async () => {
    expect((await render(JoinWhoCanJoin, 'th', { whoCanJoin: null })).trim()).toBe('');
  });

  it('shows no heading, no blank and no "to be confirmed"', async () => {
    const html = await render(JoinWhoCanJoin, 'th', { whoCanJoin: null });

    expect(html).not.toContain(join.whoCanJoin.title.th);
    expect(html.toLowerCase()).not.toContain('todo');
  });

  it('reads the site data when the page hands it no line', async () => {
    const html = await render(JoinWhoCanJoin, 'th');
    const line = site.join.whoCanJoin;

    expect(html.trim() === '').toBe(line === null);
    if (line !== null) expect(html).toContain(line.th);
  });

  it('renders the line and its heading once the team gives us one', async () => {
    const whoCanJoin = { th: 'นักศึกษา มช. ทุกคณะ', en: 'CMU students, any faculty' };

    for (const locale of ['th', 'en'] as const) {
      const html = await render(JoinWhoCanJoin, locale, { whoCanJoin });
      expect(html).toContain(whoCanJoin[locale]);
      expect(html).toContain(join.whoCanJoin.title[locale]);
    }
  });
});

describe('how to apply', () => {
  it('links the form in a new tab when there is one', async () => {
    const cta = joinCta(
      { formUrl: 'https://forms.example.org/join', note: null },
      {
        facebook: '',
        instagram: '',
        line: '',
        email: '',
      },
    );

    const html = await render(JoinHowToApply, 'th', { cta });

    expect(html).toContain('https://forms.example.org/join');
    expect(html).toContain(join.apply.formLabel.th);
    expect(html).toContain('target="_blank"');
    expect(html).toContain(th['a11y.newTab']);
  });

  it('shows the note and the channels when there is no form', async () => {
    const cta = joinCta({ formUrl: '', note: null }, CHANNELS);
    const html = await render(JoinHowToApply, 'th', { cta });

    expect(html).toContain(join.apply.followNote.th);
    expect(html).toContain('Facebook');
    expect(html).toContain('mailto:team@example.org');
    expect(html).toContain(th['channels.open']);
    // Neither of the other two states: no form button, no contact link.
    // (The form label is a substring of the band's own heading, so the
    // button's href is what tells the states apart.)
    expect(html).not.toContain('forms.example.org');
    expect(html).not.toMatch(/href="\/contact"/);
  });

  it("prefers the team's own note over the approved default", async () => {
    const note = { th: 'เปิดรับสมัครเดือนมิถุนายน', en: 'Recruitment opens in June' };
    const cta = joinCta({ formUrl: '', note }, CHANNELS);
    const html = await render(JoinHowToApply, 'th', { cta });

    expect(html).toContain(note.th);
    expect(html).not.toContain(join.apply.followNote.th);
  });

  it('sends the reader to the contact page when there is neither', async () => {
    const html = await render(JoinHowToApply, 'th', { cta: { kind: 'contact' } });

    expect(html).toContain(join.apply.contactLabel.th);
    expect(html).toContain('href="/contact"');
    expect(html).not.toContain('target="_blank"');
  });

  it('says why the reader is being sent there, above the button', async () => {
    for (const locale of ['th', 'en'] as const) {
      const html = await render(JoinHowToApply, locale, { cta: { kind: 'contact' } });
      const note = join.apply.contactNote[locale];

      expect(html, locale).toContain(note);
      expect(
        html.indexOf(note),
        `${locale}: the note comes before the button`,
      ).toBeLessThan(html.indexOf(join.apply.contactLabel[locale]));
    }
  });

  it('balances that line, so รับสมัคร is not split across two', async () => {
    const html = await render(JoinHowToApply, 'th', { cta: { kind: 'contact' } });

    // Measured at 360px: pretty broke it as "ถามรอบรับ / สมัครได้".
    expect(html).toMatch(/<p class="[^"]*text-balance[^"]*">สนใจ/);
    expect(html).not.toContain('\u2060');
  });

  it('says it only in that state: a form or channels explain themselves', async () => {
    const form = { kind: 'form', href: 'https://forms.example.org/join' };
    const channels = joinCta({ formUrl: '', note: null }, CHANNELS);

    for (const cta of [form, channels]) {
      const html = await render(JoinHowToApply, 'th', { cta });
      expect(html, cta.kind).not.toContain(join.apply.contactNote.th);
    }
  });

  it('keeps the contact fallback in the reader own language', async () => {
    const html = await render(JoinHowToApply, 'en', { cta: { kind: 'contact' } });

    expect(html).toContain(join.apply.contactLabel.en);
    expect(html).toContain('href="/en/contact"');
  });

  it('reads the site data when the page hands it no state', async () => {
    const html = await render(JoinHowToApply, 'th');
    const cta = joinCta();

    // Whichever of the three the data puts the band in, it ends in a link.
    expect(html).toMatch(/<a\b/);
    if (cta.kind === 'form') expect(html).toContain(`href="${cta.href}"`);
    if (cta.kind === 'channels') {
      for (const channel of cta.channels) {
        expect(html, channel.key).toContain(`href="${channel.href}"`);
      }
    }
    if (cta.kind === 'contact') expect(html).toContain('href="/contact"');
  });

  it('never shows an empty state: every state has a link out', async () => {
    for (const cta of [
      { kind: 'form', href: 'https://forms.example.org/join' },
      joinCta({ formUrl: '', note: null }, CHANNELS),
      { kind: 'contact' },
    ]) {
      const html = await render(JoinHowToApply, 'th', { cta });
      expect(html.match(/<a\b/g)?.length ?? 0, cta.kind).toBeGreaterThan(0);
      expect(html).toContain(join.apply.title.th);
    }
  });
});

describe('the FAQ', () => {
  it('drops the questions nobody has answered yet', async () => {
    for (const locale of ['th', 'en'] as const) {
      const html = await render(JoinFaq, locale, { items: faqItems(locale) });
      const [answered, ...unanswered] = join.faq.items;

      expect(html).toContain(answered.q[locale]);
      expect(html).toContain(answered.a?.[locale]);
      for (const item of unanswered) {
        expect(html, item.q.en).not.toContain(item.q[locale]);
      }
      expect(html.match(/<details/g) ?? []).toHaveLength(1);
    }
  });

  it('carries the source behind the answer that states a fact', async () => {
    const items = [
      {
        q: 'q',
        a: 'a',
        sources: [{ href: 'https://example.org/news', label: 'ข่าว' }],
      },
    ];
    const html = await render(JoinFaq, 'th', { items });

    expect(html).toContain(th['source.label']);
    expect(html).toContain('https://example.org/news');
  });

  it('needs no JavaScript', async () => {
    const html = await render(JoinFaq, 'th', { items: faqItems('th') });

    expect(html).toContain('<details');
    expect(html).not.toContain('<script');
  });

  it('renders nothing when no question has an answer', async () => {
    expect((await render(JoinFaq, 'th', { items: [] })).trim()).toBe('');
  });

  it('heads the band in the language of the page', async () => {
    expect(await render(JoinFaq, 'en', { items: faqItems('en') })).toContain(
      join.faq.title.en,
    );
    expect(en['channels.email']).not.toBe(th['channels.email']);
  });
});

describe('the join bands as a side-heading layout', () => {
  const bands = (): {
    name: string;
    band: Renderable;
    props: Record<string, unknown>;
  }[] => [
    { name: 'learn', band: JoinLearn, props: {} },
    {
      name: 'who can join',
      band: JoinWhoCanJoin,
      props: { whoCanJoin: { th: 'ทุกคณะ', en: 'Any faculty' } },
    },
    { name: 'how to apply', band: JoinHowToApply, props: {} },
    { name: 'faq', band: JoinFaq, props: { items: faqItems('th') } },
  ];

  it('takes the gap under the heading from the layout, and adds none', async () => {
    for (const { name, band, props } of bands()) {
      const rows = sideHeadingRows(await render(band, 'th', props));

      expect(rows, name).toHaveLength(1);
      expect(rows[0]?.content, name).toContain(STACKED_GAP);
      expect(rows[0]?.firstTag, name).not.toMatch(TOP_MARGIN);
    }
  });
});
