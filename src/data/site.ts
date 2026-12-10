/**
 * The facts about the team that are not page copy: how to reach it, who
 * supports it, and the switches that hide a block until the team confirms it.
 *
 * Empty is a real value here. CLAUDE.md golden rule 1 forbids inventing a
 * social link or a form URL, so every channel the team has not given us yet is
 * an empty string, and every component that reads one renders nothing for it.
 * The four empty slots are deliberate: whoever fills them can see what is
 * missing. docs/CONTENT_GAPS.md items 4 and 5 track them.
 *
 * ⚠️ A warning from docs/CONTENT.md, worth repeating where the value goes: the
 * Facebook page called "CMU Enactus" belongs to Central Methodist University
 * in the United States. It is not this team. Do not put it in `social`.
 */
import type { IconName } from '../components/ui/icons';
import type { Locale } from '../i18n/utils';

/** A name that reads correctly in both languages. */
export type Bilingual = Record<Locale, string>;

/**
 * The team's own channels. All empty until the team confirms them: none of
 * these has been verified (docs/CONTENT.md → Contact).
 */
export interface SocialLinks {
  facebook: string;
  instagram: string;
  /** A LINE Official Account URL, e.g. https://lin.ee/… */
  line: string;
  /** A plain address, without `mailto:`. */
  email: string;
}

export interface Recruitment {
  /** A Google Form or similar. Empty means "no open round we can link to". */
  formUrl: string;
  /**
   * What to say instead when there is no form, if the team gives us a line.
   * Null means the join page uses the approved default from docs/CONTENT.md
   * ("ติดตามประกาศรับสมัครได้ทางช่องทางของทีม"), which is in the string table.
   */
  note: Bilingual | null;
}

/**
 * What the join page says about who the team is open to.
 *
 * `whoCanJoin` is null, and the block is simply absent until it has a value.
 * docs/CONTENT.md marks the line ⚠️ TEAM and gives a draft only, so printing
 * the draft would be this site inventing a membership rule on the team's
 * behalf (CLAUDE.md golden rule 1, docs/CONTENT_GAPS.md item 18).
 */
export interface Join {
  whoCanJoin: Bilingual | null;
}

/**
 * An organisation the team works under or alongside. These are shown as text
 * names with links, never as logos: CLAUDE.md golden rule 7 keeps other
 * people's marks off the site until written permission exists.
 */
export interface Partner {
  name: Bilingual;
  /** The organisation's own page, when docs/CONTENT.md gives one. */
  url: string;
  /** A plain address, without `mailto:`. Empty where none is published. */
  email: string;
  /** As the organisation prints it. Empty where none is published. */
  phone: string;
  /**
   * Ids in src/content/sources.json: the pages the address and the number
   * are printed on. A phone number is a factual claim like any other and
   * carries where it came from (CLAUDE.md golden rule 8). An organisation
   * with no details to show needs no source, so the list may be empty.
   */
  sourceIds: string[];
}

/**
 * What the team is, as opposed to how to reach it.
 *
 * `foundedYear` is null, and that is the whole point: docs/CONTENT.md says
 * plainly "Founding year: ⚠️ TEAM. Do not show it until it is provided."
 * The about page renders the line only when this has a value, so there is
 * nowhere for a guessed year to appear (docs/CONTENT_GAPS.md item 6).
 */
export interface About {
  /** The Common Era year the team started, e.g. '2019'. Shown as 2562 in Thai. */
  foundedYear: string | null;
}

/** Blocks that stay hidden until the team confirms the content behind them. */
export interface Flags {
  /** The four-step "how we work with communities" (CONTENT_GAPS.md item 11). */
  showHowWeWork: boolean;
  /**
   * The project's `status` word, on the card and in the facts row
   * (CONTENT_GAPS.md item 15). Nobody has confirmed whether WhyWaste is still
   * running, so the value in the entry is a guess and stays unpublished.
   */
  showProjectStatus: boolean;
}

/**
 * The university the team belongs to. It is named in the footer and in the
 * `parentOrganization` of the home page's structured data, so a search engine
 * reads "Enactus CMU" as part of CMU rather than as an unrelated body with a
 * similar name.
 *
 * The URL is the university's own site: docs/CONTENT.md cites a page on it
 * (sources S9), so this is not a guess about where CMU lives.
 */
export interface University {
  name: Bilingual;
  url: string;
}

export interface Site {
  social: SocialLinks;
  university: University;
  recruitment: Recruitment;
  join: Join;
  about: About;
  flags: Flags;
  partners: Partner[];
}

export const site: Site = {
  university: {
    name: {
      th: 'มหาวิทยาลัยเชียงใหม่',
      en: 'Chiang Mai University',
    },
    url: 'https://www.cmu.ac.th',
  },

  social: {
    /**
     * ⚠️ Not the page called "CMU Enactus": that one belongs to Central
     * Methodist University in the United States, not to Chiang Mai
     * University. Whoever fills this in must have the URL from the team
     * itself (docs/CONTENT.md → Contact, docs/CONTENT_GAPS.md item 4).
     */
    facebook: '',
    instagram: '',
    line: '',
    email: '',
  },

  recruitment: {
    formUrl: '',
    note: null,
  },

  join: {
    whoCanJoin: null,
  },

  about: {
    foundedYear: null,
  },

  flags: {
    showHowWeWork: false,
    showProjectStatus: false,
  },

  partners: [
    {
      name: {
        th: 'กองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่',
        en: 'CMU Student Development Division',
      },
      /**
       * docs/CONTENT.md gave `https://sa.cmu.ac.th` and asked whether it
       * opens. It does not: the host has no DNS record at all, so the link
       * was dead in the footer of every page. This is the division's own
       * site, linked as its website from the university's page for it
       * (https://www.cmu.ac.th/th/Organization/student_development_division).
       */
      url: 'https://sdd.oop.cmu.ac.th',
      /**
       * Both are printed by the university itself, on its page for the
       * division (S9): "เบอร์โทร : +66 5394 3039" and "อีเมล sddcmu@gmail.com".
       * The number is written here in the local form the division's own
       * contact page prints, "053-943039" (S10), because that is the form a
       * reader in Thailand dials. The two pages are the same number.
       *
       * The division's site also shows 0-5394-3033 in a second block and in
       * its footer. That is a different number from the one the university
       * publishes, and nothing says which desk it reaches, so it is not here.
       */
      email: 'sddcmu@gmail.com',
      phone: '053-943039',
      sourceIds: ['S9', 'S10'],
    },
    {
      name: {
        th: 'มูลนิธิรากแก้ว (โครงการรากแก้ว – Enactus ระดับประเทศ)',
        en: 'Rakkaew Foundation (the national Rakkaew – Enactus programme)',
      },
      url: 'https://www.rakkaew.org/',
      email: 'contact@rakkaew.org',
      phone: '082-542-9462',
      sourceIds: ['S8'],
    },
  ],
};

/**
 * One of the team's channels, ready to render. Only the channels that have a
 * value come back, so a component can map over the result without checking
 * anything — today that list is empty and the footer shows no channel block.
 *
 * The labels are the channels' own names, which are the same in both
 * languages; for email the label is the address, because that is the useful
 * thing to read. There are no brand icons (see src/components/ui/icons.ts), so
 * the three accounts share the generic `link` icon.
 */
export interface SocialChannel {
  key: keyof SocialLinks;
  label: string;
  href: string;
  icon: IconName;
}

export function socialChannels(from: SocialLinks = site.social): SocialChannel[] {
  const channels: SocialChannel[] = [];

  if (from.facebook)
    channels.push({
      key: 'facebook',
      label: 'Facebook',
      href: from.facebook,
      icon: 'link',
    });
  if (from.instagram)
    channels.push({
      key: 'instagram',
      label: 'Instagram',
      href: from.instagram,
      icon: 'link',
    });
  if (from.line)
    channels.push({
      key: 'line',
      label: 'LINE',
      href: from.line,
      icon: 'message-circle',
    });
  if (from.email)
    channels.push({
      key: 'email',
      label: from.email,
      href: `mailto:${from.email}`,
      icon: 'mail',
    });

  return channels;
}

/** True when the team has given us at least one way to be reached. */
export function hasAnyChannel(from: SocialLinks = site.social): boolean {
  return socialChannels(from).length > 0;
}
