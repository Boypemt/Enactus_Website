/**
 * A way to reach somebody, turned into the row the contact and join pages
 * render: what to call it, what it points at, and what the button says.
 *
 * It is here rather than in `socialChannels()` (src/data/site.ts) because
 * every part of it depends on the language of the page, and the site data is
 * a plain table of facts with no locale in it. It is here rather than in the
 * component because three lists are built from the same row — the contact
 * page's channels, the join page's "follow our channels" fallback, and the
 * email and phone of a partner organisation — and a row built three times is
 * a row that comes out differently in one of them.
 *
 * An address and a phone number are rows of exactly this shape, which is why
 * `emailRow` and `phoneRow` are here beside the accounts: a reader tapping
 * "ส่งอีเมล" does not care whether the address belongs to the team or to the
 * Rakkaew Foundation, and one row means one set of tap targets to get right.
 *
 * The button's words are a verb and, where there is one, the English name the
 * verb acts on: "เปิด" + "Facebook". They are two fields and not one string
 * because the Thai page marks the English word `lang="en"` so a screen reader
 * switches voice for it (DESIGN_SYSTEM.md → Accessibility checklist), and
 * because the space between them belongs to the layout, not to the copy.
 *
 * Email and phone are the channels whose names are words rather than brands,
 * so their labels are translated and their verbs stand alone ("ส่งอีเมล",
 * "โทร"): "เปิด team@example.org" is not what anyone does with an address.
 */
import type { IconName } from '../components/ui/icons';
import {
  site,
  socialChannels,
  type Partner,
  type SocialChannel,
  type SocialLinks,
} from '../data/site';
import { useT, type Locale } from '../i18n/utils';
import { mailtoHref, readableUrl, telHref } from './links';

/** The words on a row's button. */
export interface ChannelAction {
  /** "เปิด" / "Open", or a verb that stands alone like "ส่งอีเมล". */
  verb: string;
  /** The English name the verb acts on, shown after it in `lang="en"`. */
  term?: string | undefined;
}

export interface ChannelRow {
  /** Unique within the list it is rendered in. */
  key: string;
  icon: IconName;
  /** What to call the channel. */
  label: string;
  /** Set when the label is an English name sitting in Thai text. */
  labelLang?: 'en' | undefined;
  /** Where the link goes, as a reader reads it: an address, or a short URL. */
  detail: string;
  href: string;
  action: ChannelAction;
  /**
   * `mailto:` and `tel:` hand over to another app rather than opening a tab,
   * so neither is external and neither says "opens in a new tab".
   */
  external: boolean;
}

/** An email address, wherever it belongs. */
export function emailRow(address: string, locale: Locale): ChannelRow {
  const t = useT(locale);
  return {
    key: 'email',
    icon: 'mail',
    label: t('channels.email'),
    detail: address,
    href: mailtoHref(address),
    action: { verb: t('channels.email.action') },
    external: false,
  };
}

/** A phone number, shown as it is published and dialled as it is written. */
export function phoneRow(number: string, locale: Locale): ChannelRow {
  const t = useT(locale);
  return {
    key: 'phone',
    icon: 'phone',
    label: t('channels.phone'),
    detail: number,
    href: telHref(number),
    action: { verb: t('channels.phone.action') },
    external: false,
  };
}

/** One of the team's channels as a row, in the language of the page. */
export function channelRow(channel: SocialChannel, locale: Locale): ChannelRow {
  // `socialChannels` labels email with the address, which is what a reader
  // wants to see in the footer; here it is the detail line instead.
  if (channel.key === 'email') return emailRow(channel.label, locale);

  const t = useT(locale);
  return {
    key: channel.key,
    icon: channel.icon,
    label: channel.label,
    labelLang: 'en',
    detail: readableUrl(channel.href),
    href: channel.href,
    action: { verb: t('channels.open'), term: channel.label },
    external: true,
  };
}

/**
 * Every channel the team has, as rows. Empty while the team has given us none
 * (docs/CONTENT_GAPS.md item 4), and the pages say so in their own way.
 */
export function channelRows(
  locale: Locale,
  from: SocialLinks = site.social,
): ChannelRow[] {
  return socialChannels(from).map((channel) => channelRow(channel, locale));
}

/**
 * How to reach one partner organisation, from the details docs/CONTENT.md
 * gives for it. The CMU Student Development Division has neither an address
 * nor a number there, so it gets no rows and its name and page are all the
 * block shows (CLAUDE.md golden rule 1).
 */
export function partnerRows(partner: Partner, locale: Locale): ChannelRow[] {
  const rows: ChannelRow[] = [];
  if (partner.email !== '') rows.push(emailRow(partner.email, locale));
  if (partner.phone !== '') rows.push(phoneRow(partner.phone, locale));
  return rows;
}
