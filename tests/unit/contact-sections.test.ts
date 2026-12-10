/**
 * The contact page's two bands.
 *
 * The question that matters is what the page offers while the team has given
 * us no channel of its own, which is where the data stands today: a sentence
 * that names a door, and below it the organisation that door belongs to.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import ContactChannels from '../../src/components/sections/ContactChannels.astro';
import RelatedOrganisations from '../../src/components/sections/RelatedOrganisations.astro';
import { site, type Partner, type SocialLinks } from '../../src/data/site';
import en from '../../src/i18n/en.json';
import th from '../../src/i18n/th.json';
import type { Locale } from '../../src/i18n/utils';
import { channelRows, partnerRows } from '../../src/lib/channels';
import { STACKED_GAP, sideHeadingRows, TOP_MARGIN } from './side-heading-rows';

const container = await AstroContainer.create();

const url = (locale: Locale): string =>
  locale === 'th' ? 'https://example.com/contact' : 'https://example.com/en/contact';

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

const ALL: SocialLinks = {
  facebook: 'https://www.facebook.com/example-team',
  instagram: 'https://www.instagram.com/example-team',
  line: 'https://lin.ee/aBc123',
  email: 'team@example.org',
};

describe('the team channels band', () => {
  it('says what to do instead while the team has no channel of its own', async () => {
    for (const locale of ['th', 'en'] as const) {
      const table = locale === 'th' ? th : en;
      const html = await render(ContactChannels, locale, { rows: [] });

      expect(html, locale).toContain(table['channels.title']);
      expect(html, locale).toContain(table['channels.none']);
    }
  });

  it('shows the channels the live data holds, however many that is', async () => {
    const rows = channelRows('th');
    const html = await render(ContactChannels, 'th');

    // The band reads the site data when the page hands it no rows.
    expect(rows).toEqual(channelRows('th', site.social));
    for (const row of rows) expect(html, row.key).toContain(`href="${row.href}"`);
    // The empty-state sentence belongs to one state and only that one.
    expect(html.includes(th['channels.none'])).toBe(rows.length === 0);
  });

  it('leaves a reader something to do rather than a heading over a blank', async () => {
    const html = await render(ContactChannels, 'th', { rows: [] });

    // The sentence names the CMU Student Development Division, which is the
    // band below this one, with its page.
    expect(html).toContain('กองพัฒนานักศึกษา');
    // It says what to do now. No "coming soon" in either language, and no
    // promise about when a channel will appear (golden rule 1).
    expect(html.toLowerCase()).not.toContain('coming soon');
    expect(html).not.toMatch(/เร็ว\s*ๆ\s*นี้/);
    expect(html.toLowerCase()).not.toContain('being added');
  });

  it('shows a row per channel once the team gives us some', async () => {
    const rows = channelRows('th', ALL);
    const html = await render(ContactChannels, 'th', { rows });

    expect(html.match(/<li/g) ?? []).toHaveLength(4);
    expect(html).toContain('Facebook');
    expect(html).toContain('Instagram');
    expect(html).toContain('LINE');
    expect(html).toContain('mailto:team@example.org');
    // The empty-state sentence is gone the moment there is a channel.
    expect(html).not.toContain(th['channels.none']);
  });

  it('separates the rows with a line rather than boxing each one', async () => {
    const html = await render(ContactChannels, 'th', { rows: channelRows('th', ALL) });

    expect(html).toContain('border-t border-line');
    expect(html).not.toContain('shadow');
  });

  it('is a list, so a screen reader counts the channels first', async () => {
    const html = await render(ContactChannels, 'th', { rows: channelRows('th', ALL) });
    expect(html).toContain('<ul');
  });
});

describe('the related organisations band', () => {
  it('names every organisation and links its own page', async () => {
    for (const locale of ['th', 'en'] as const) {
      const table = locale === 'th' ? th : en;
      const html = await render(RelatedOrganisations, locale);

      expect(html, locale).toContain(table['partners.title']);
      for (const partner of site.partners) {
        expect(html, partner.name.en).toContain(partner.name[locale]);
        expect(html, partner.name.en).toContain(partner.url);
      }
    }
  });

  it('turns an address and a number into links, and dials what it shows', async () => {
    const partners: Partner[] = [
      {
        name: { th: 'องค์กร', en: 'An organisation' },
        url: 'https://example.org',
        email: 'hello@example.org',
        // Written the way an organisation in Thailand prints it.
        phone: '082-542-9462',
        sourceIds: [],
      },
    ];
    const html = await render(RelatedOrganisations, 'th', { partners });

    expect(html).toContain('href="mailto:hello@example.org"');
    // Dialled without the separators, shown with them.
    expect(html).toContain('href="tel:0825429462"');
    expect(html).toContain('082-542-9462');
  });

  it('shows every address and number the data gives, and no other', async () => {
    const html = await render(RelatedOrganisations, 'th');

    for (const partner of site.partners) {
      for (const row of partnerRows(partner, 'th')) {
        expect(html, `${partner.name.en} ${row.key}`).toContain(`href="${row.href}"`);
        expect(html, `${partner.name.en} ${row.key}`).toContain(row.detail);
      }
    }

    // One link per detail in the data: nothing is filled in by guessing
    // which address or number an organisation "probably" has.
    const details = site.partners.flatMap((partner) => partnerRows(partner, 'th'));
    expect(html.match(/href="(mailto|tel):/g) ?? []).toHaveLength(details.length);
  });

  it('invents nothing for an organisation that published no details', async () => {
    const partners: Partner[] = [
      {
        name: { th: 'องค์กร', en: 'An organisation' },
        url: 'https://example.org',
        email: '',
        phone: '',
        sourceIds: [],
      },
    ];
    const html = await render(RelatedOrganisations, 'th', { partners });

    expect(html).toContain('องค์กร');
    expect(html).not.toContain('mailto:');
    expect(html).not.toContain('tel:');
  });

  it('shows where each number and address came from', async () => {
    const sources = [
      [{ href: 'https://example.org/cmu', label: 'มช.' }],
      [{ href: 'https://example.org/rakkaew', label: 'รากแก้ว' }],
    ];
    const html = await render(RelatedOrganisations, 'th', { sources });

    expect(html.match(new RegExp(th['source.label'], 'g')) ?? []).toHaveLength(2);
    expect(html).toContain('https://example.org/cmu');
    expect(html).toContain('https://example.org/rakkaew');
  });

  it('shows no source line for a partner that has none', async () => {
    const partners: Partner[] = [
      {
        name: { th: 'องค์กร', en: 'An organisation' },
        url: 'https://example.org',
        email: '',
        phone: '',
        sourceIds: [],
      },
    ];
    const html = await render(RelatedOrganisations, 'th', { partners, sources: [[]] });

    expect(html).not.toContain(th['source.label']);
  });

  it('shows a name without a link where there is no page for it', async () => {
    const partners: Partner[] = [
      {
        name: { th: 'องค์กร', en: 'An organisation' },
        url: '',
        email: '',
        phone: '',
        sourceIds: [],
      },
    ];
    const html = await render(RelatedOrganisations, 'th', { partners });

    expect(html).toContain('องค์กร');
    expect(html).not.toContain('<a');
  });

  it('shows no logo: a partner is a name until permission exists', async () => {
    const html = await render(RelatedOrganisations, 'th');

    expect(html).not.toContain('<img');
    expect(html).not.toContain('logo');
  });

  it('names the organisations at h3, under the band heading', async () => {
    const html = await render(RelatedOrganisations, 'th');

    expect(html.match(/<h3/g) ?? []).toHaveLength(site.partners.length);
    expect(html).not.toContain('<h1');
  });

  it('breaks the names at word boundaries, not inside รากแก้ว', async () => {
    const html = await render(RelatedOrganisations, 'th');

    // Measured at 360px: the base layer's `text-wrap: balance` split the
    // Foundation's own name as "โครงการราก / แก้ว". `text-pretty` breaks
    // after รากแก้ว instead (DESIGN_SYSTEM.md → Thai line breaks).
    expect(html).toMatch(/<h3 class="[^"]*text-pretty/);
    // Never a joiner, and never a nowrap that would overflow a phone.
    expect(html).not.toContain('\u2060');
    expect(html).not.toContain('whitespace-nowrap');
  });

  it('sets the names at lead size: on the page they are links, not titles', async () => {
    const html = await render(RelatedOrganisations, 'th');

    // h3 for the outline, text-lead on the page — at h3 the longer name took
    // three lines of a 360px screen and shouted over the band's own heading.
    expect(html).toMatch(/<h3 class="[^"]*text-lead/);
    expect(html).not.toMatch(/<h3 class="[^"]*text-h3/);
  });

  it('renders nothing with no partners at all', async () => {
    expect((await render(RelatedOrganisations, 'th', { partners: [] })).trim()).toBe('');
  });
});

describe('the contact page as a whole', () => {
  /**
   * The page itself cannot be rendered under Vitest — it resolves the sources
   * behind the partners' phone numbers, and the content store only exists in
   * a build — so the promise it makes is pinned on its two bands instead.
   * The site check renders the real page for its h1, title and axe pass.
   */
  it('builds no form: v1 has no backend to post one to', async () => {
    for (const band of [ContactChannels, RelatedOrganisations]) {
      const html = await render(band, 'th');

      expect(html).not.toContain('<form');
      expect(html).not.toContain('<input');
      expect(html).not.toContain('<textarea');
      expect(html).not.toContain('<button');
    }
  });

  it('opens with no heading above h2, so the page hero keeps the only h1', async () => {
    for (const band of [ContactChannels, RelatedOrganisations]) {
      const html = await render(band, 'th');

      expect(html).not.toContain('<h1');
      expect(html.match(/<h2/g) ?? []).toHaveLength(1);
    }
  });

  it('shows no English copy on the Thai page, and no filler', async () => {
    for (const band of [ContactChannels, RelatedOrganisations]) {
      const html = await render(band, 'th');

      expect(html.toLowerCase()).not.toContain('lorem');
      expect(html).not.toContain('TODO');
      expect(html).not.toContain(en['channels.title']);
      expect(html).not.toContain(en['partners.title']);
    }
  });
});

describe('the contact bands as a side-heading layout', () => {
  it('takes the gap under the heading from the layout, and adds none', async () => {
    const bands: { name: string; band: Renderable; props: Record<string, unknown> }[] = [
      { name: 'channels, empty', band: ContactChannels, props: {} },
      {
        name: 'channels, filled',
        band: ContactChannels,
        props: { rows: channelRows('th', ALL) },
      },
      { name: 'related organisations', band: RelatedOrganisations, props: {} },
    ];

    for (const { name, band, props } of bands) {
      const rows = sideHeadingRows(await render(band, 'th', props));

      expect(rows, name).toHaveLength(1);
      expect(rows[0]?.content, name).toContain(STACKED_GAP);
      expect(rows[0]?.firstTag, name).not.toMatch(TOP_MARGIN);
    }
  });
});
