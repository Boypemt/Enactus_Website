/**
 * What the join page offers a reader under "how to apply", given what the team
 * has actually given us.
 *
 * docs/CONTENT.md writes the answer as a chain of three, and the point of it
 * is that the page always ends in something a reader can do — today, with no
 * form and no channel, that is the contact page. A page that showed "the form
 * is not open yet" and stopped would be the filler golden rule 1 forbids.
 *
 * It is a pure function, apart from reading the site data as its default, so
 * all three states can be tested without rendering anything (the acceptance
 * criteria in docs/prompts/11-join-contact.md).
 *
 * The channels come back with the decision rather than being looked up again
 * by the caller: `kind: 'channels'` then *carries* the channels it was chosen
 * for, so there is no way to render that state with an empty list.
 */
import type { JoinFaqEntry } from '../data/join';
import {
  site,
  socialChannels,
  type Bilingual,
  type Recruitment,
  type SocialChannel,
  type SocialLinks,
} from '../data/site';
import type { Locale } from '../i18n/utils';

export type JoinCta =
  /** There is a recruitment form: an external link to it, and nothing else. */
  | { kind: 'form'; href: string }
  /**
   * No form, but the team has channels: the note, then the channels. `note`
   * is the team's own line when they have given us one, and null when the
   * page should use the approved default from the string table.
   */
  | { kind: 'channels'; channels: SocialChannel[]; note: Bilingual | null }
  /** Neither: the contact page, which always exists. */
  | { kind: 'contact' };

export function joinCta(
  recruitment: Recruitment = site.recruitment,
  social: SocialLinks = site.social,
): JoinCta {
  const href = recruitment.formUrl.trim();
  if (href !== '') return { kind: 'form', href };

  const channels = socialChannels(social);
  if (channels.length > 0) {
    return { kind: 'channels', channels, note: recruitment.note };
  }

  return { kind: 'contact' };
}

/** An FAQ row that has an answer, in one language. */
export interface JoinFaqRow {
  q: string;
  a: string;
  /** Ids in src/content/sources.json, for the page to resolve. */
  sourceIds: string[];
}

/**
 * The FAQ rows worth showing: the ones somebody has answered.
 *
 * A question with no answer is dropped rather than shown with an empty panel
 * — two of the three questions docs/CONTENT.md lists are waiting on the team
 * (docs/CONTENT_GAPS.md item 12), and a row that opens onto nothing is the
 * filler golden rule 1 forbids. The order of the rest is CONTENT.md's.
 */
export function answeredFaq(items: JoinFaqEntry[], locale: Locale): JoinFaqRow[] {
  return items
    .filter((item): item is JoinFaqEntry & { a: Bilingual } => item.a !== null)
    .map((item) => ({
      q: item.q[locale],
      a: item.a[locale],
      sourceIds: item.sourceIds,
    }));
}
