/**
 * The join page's own copy, in both languages.
 *
 * Same reasoning as src/data/home.ts and src/data/about.ts: these strings are
 * a structure rather than a flat list of labels, so `Bilingual` keeps each
 * pair together and a value cannot exist in one language only.
 *
 * Every sentence is from docs/CONTENT.md → Join us. Two things are not:
 *
 * - **The four block headings.** CONTENT.md named the blocks in English only,
 *   as it did for the about page and the project pages. The team approved the
 *   Thai in the review of PR #14 and it is written down there now, so nothing
 *   here is unconfirmed (docs/CONTENT_GAPS.md item 19, answered).
 * - **The "who can join" line**, which CONTENT.md marks TEAM. It is not in
 *   this file at all: it is `site.join.whoCanJoin`, which is null, so the
 *   block does not render (item 18). Only its heading is here.
 */
import type { IconName } from '../components/ui/icons';
import type { Bilingual } from './site';

/**
 * One of the four things a member does. The icon is a hint beside the line,
 * never the thing that carries it: the line says it in words
 * (DESIGN_SYSTEM.md → Accessibility checklist).
 */
export interface JoinLearnItem {
  icon: IconName;
  text: Bilingual;
}

/**
 * One FAQ row. `a` is null for a question nobody has answered yet, and the row
 * is dropped rather than shown with an empty panel (docs/CONTENT_GAPS.md item
 * 12). A question is not a claim, so the row carries its sources only where
 * the answer states a fact (CLAUDE.md golden rule 8).
 */
export interface JoinFaqEntry {
  q: Bilingual;
  a: Bilingual | null;
  /** Ids in src/content/sources.json, in the order they should be shown. */
  sourceIds: string[];
}

export interface JoinCopy {
  learn: { title: Bilingual; items: JoinLearnItem[] };
  /** The heading only: the line itself is site.join.whoCanJoin. */
  whoCanJoin: { title: Bilingual };
  apply: {
    title: Bilingual;
    /** On the button to the recruitment form, when there is one. */
    formLabel: Bilingual;
    /**
     * What to say instead when there is no form but the team has channels.
     * `site.recruitment.note` overrides it if the team writes their own line.
     */
    followNote: Bilingual;
    /**
     * The line above that button, in the same state. The button alone said
     * "ติดต่อทีม" under "วิธีสมัครร่วมทีม" and left a reader to work out why
     * they were being sent to the contact page; this says what to ask for.
     * Approved by the team in the review of PR #14.
     */
    contactNote: Bilingual;
    /** On the button to /contact, the last link in the chain. */
    contactLabel: Bilingual;
  };
  faq: { title: Bilingual; items: JoinFaqEntry[] };
}

export const join: JoinCopy = {
  learn: {
    title: {
      th: 'สิ่งที่จะได้ทำและได้เรียนรู้',
      en: "What you'll do and learn",
    },
    items: [
      {
        icon: 'map-pin',
        text: { th: 'ลงพื้นที่ทำงานกับชุมชนจริง', en: 'Work with real communities' },
      },
      {
        icon: 'store',
        text: {
          th: 'วางแผนธุรกิจและทดลองขายสินค้า',
          en: 'Plan a business and test-sell products',
        },
      },
      {
        icon: 'users',
        text: { th: 'ทำงานกับเพื่อนต่างคณะ', en: 'Work with students from other faculties' },
      },
      {
        icon: 'presentation',
        text: {
          th: 'นำเสนอผลงานบนเวทีระดับประเทศและระดับโลก',
          en: 'Present on national and international stages',
        },
      },
    ],
  },

  whoCanJoin: {
    title: { th: 'ใครสมัครได้', en: 'Who can join' },
  },

  apply: {
    title: { th: 'วิธีสมัครร่วมทีม', en: 'How to apply' },
    formLabel: { th: 'สมัครร่วมทีม', en: 'Apply to join' },
    followNote: {
      th: 'ติดตามประกาศรับสมัครได้ทางช่องทางของทีม',
      en: 'Follow our channels for the next recruitment round',
    },
    contactNote: {
      th: 'สนใจร่วมทีม ติดต่อทีมเพื่อถามรอบรับสมัครได้',
      en: 'Interested? Contact the team to ask about the next intake.',
    },
    contactLabel: { th: 'ติดต่อทีม', en: 'Contact the team' },
  },

  faq: {
    title: { th: 'คำถามที่พบบ่อย', en: 'Frequently asked questions' },
    items: [
      {
        q: { th: 'ต้องเรียนคณะบริหารธุรกิจไหม?', en: 'Do I need to study business?' },
        a: {
          th: 'ไม่จำเป็น สมาชิกและอาจารย์ที่ปรึกษามาจากหลายคณะ',
          en: 'No. Members and advisors come from many faculties.',
        },
        sourceIds: ['S5'],
      },
      {
        q: { th: 'ใช้เวลามากไหม?', en: 'How much time does it take?' },
        a: null,
        sourceIds: [],
      },
      {
        q: { th: 'มีค่าใช้จ่ายไหม?', en: 'Does it cost anything?' },
        a: null,
        sourceIds: [],
      },
    ],
  },
};
