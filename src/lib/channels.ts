/**
 * One of the team's channels, turned into the row the contact and join pages
 * render: what to call it, what it points at, and what the button says.
 *
 * It is here rather than in `socialChannels()` (src/data/site.ts) because
 * every part of it depends on the language of the page, and the site data is
 * a plain table of facts with no locale in it. It is here rather than in the
 * component because two pages build the same rows — the contact page's list of
 * channels, and the join page's "follow our channels" fallback — and a row
 * built twice is a row that comes out differently on one of them.
 *
 * The button's words are a verb and, where there is one, the English name the
 * verb acts on: "เปิด" + "Facebook". They are two fields and not one string
 * because the Thai page marks the English word `lang="en"` so a screen reader
 * switches voice for it (DESIGN_SYSTEM.md → Accessibility checklist), and
 * because the space between them belongs to the layout, not to the copy.
 *
 * Email is the one channel whose name is a word rather than a brand, so its
 * label is translated and its action is a verb on its own ("ส่งอีเมล"): "เปิด
 * team@example.org" is not what anyone does with an address.
 */
import type { IconName } from '../components/ui/icons';
import { site, socialChannels, type SocialChannel, type SocialLinks } from '../data/site';
import { useT, type Locale } from '../i18n/utils';
import { readableUrl } from './links';

/** The words on a channel's button. */
export interface ChannelAction {
  /** "เปิด" / "Open", or a verb that stands alone like "ส่งอีเมล". */
  verb: string;
  /** The English name the verb acts on, shown after it in `lang="en"`. */
  term?: string | undefined;
}

export interface ChannelRow {
  key: keyof SocialLinks;
  icon: IconName;
  /** What to call the channel. */
  label: string;
  /** Set when the label is an English name sitting in Thai text. */
  labelLang?: 'en' | undefined;
  /** Where the link goes, as a reader reads it: an address, or a short URL. */
  detail: string;
  href: string;
  action: ChannelAction;
  /** A `mailto:` link opens a mail app, not a tab, so email is not external. */
  external: boolean;
}

/** One channel as a row, in the language of the page. */
export function channelRow(channel: SocialChannel, locale: Locale): ChannelRow {
  const t = useT(locale);

  if (channel.key === 'email') {
    return {
      key: channel.key,
      icon: channel.icon,
      label: t('channels.email'),
      // `socialChannels` labels email with the address, which is what a
      // reader wants to see: here it is the detail line instead.
      detail: channel.label,
      href: channel.href,
      action: { verb: t('channels.email.action') },
      external: false,
    };
  }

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
