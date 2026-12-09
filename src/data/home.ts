/**
 * The home page's own copy, in both languages.
 *
 * Why it lives here and not in `src/i18n/th.json`: these strings are a
 * structure, not a flat list of labels. A row of the "who we work with" block
 * is a title, a sentence, a button label, an icon and a path that belong
 * together, and splitting them into five dotted keys per row would let one of
 * them go missing without anything noticing. `Bilingual` makes the pair the
 * unit instead, so a value cannot exist in one language only — which is what
 * the flat files are there to guarantee. `src/data/routes.ts` already stores
 * each page's h1 and lead the same way.
 *
 * Every string below is from docs/CONTENT.md → Home. Nothing here is written
 * for the site; a block whose copy the team has not approved is not in this
 * file (CLAUDE.md golden rule 1).
 */
import type { IconName } from '../components/ui/icons';
import type { Bilingual } from './site';

/** A button, with the Thai-canonical path it goes to. */
export interface HomeAction {
  label: Bilingual;
  /** `localizePath` turns it into the English path on the English page. */
  path: string;
}

export interface HeroCopy {
  /** The line above the h1: it says who the team is, so it carries real information. */
  kicker: Bilingual;
  actions: { primary: HomeAction; secondary: HomeAction };
  /**
   * Alt text for the hero photo, in the language of the page.
   *
   * Empty on purpose: there is no photo yet (docs/CONTENT_GAPS.md item 3), and
   * CONTENT.md gives only an example of what its alt text might say. The hero
   * shows the empty leaf until the team sends a photo *and* the sentence that
   * describes it — an image with no alt text in the page's language is not
   * shown at all (CLAUDE.md golden rule 6).
   */
  imageAlt: Bilingual;
}

/**
 * One line of what the name means: the English word, the part of it that the
 * name is built from, and the gloss in the reader's language.
 *
 * `emphasis` is the first few letters of `word` rather than markup inside a
 * string, so the component decides how to show it and the data stays text.
 */
export interface NameMeaning {
  /** The English word, the same in both languages. */
  word: string;
  /** The leading letters the name takes, e.g. `En` of `Entrepreneurial`. */
  emphasis: string;
  gloss: Bilingual;
}

export interface WhatIsEnactusCopy {
  title: Bilingual;
  body: Bilingual;
  meaning: NameMeaning[];
  /** Ids in src/content/sources.json, in the order they should be shown. */
  sourceIds: string[];
}

/**
 * One of the three people the site is written for: who they are, what the team
 * can do with them, and the page that tells them how.
 *
 * The icon is a hint beside the title, never the thing that carries the
 * meaning: the title says who the row is for in words (DESIGN_SYSTEM.md →
 * Accessibility checklist, never convey meaning by colour or shape alone).
 */
export interface AudiencePath {
  icon: IconName;
  title: Bilingual;
  /** One sentence. If it needs two, the row is doing too much. */
  text: Bilingual;
  action: HomeAction;
}

export interface FeaturedProjectCopy {
  /** The `slug` of the entry in src/content/projects. */
  slug: string;
  action: HomeAction;
}

/**
 * The four steps of working with a community.
 *
 * ⚠️ Not confirmed. docs/CONTENT.md marks the whole block TEAM: it is the
 * general Enactus approach, and nobody has said yet that it is what this team
 * actually does. `site.flags.showHowWeWork` is false, so the band does not
 * render (docs/CONTENT_GAPS.md item 11).
 *
 * The Thai title is the one string on this page that CONTENT.md does not give
 * in both languages — it names the block in English only — so it is written
 * out here and needs confirming with the steps themselves.
 */
export interface HowWeWorkCopy {
  title: Bilingual;
  steps: { title: Bilingual; body: Bilingual }[];
}

/**
 * The one "what now?" band, above the footer. The first action is the filled
 * yellow button and the rest are outlined: that is CtaBand's own default, and
 * it is the hierarchy CONTENT.md asks for, so no variant is stored here.
 */
export interface CtaCopy {
  title: Bilingual;
  body: Bilingual;
  actions: HomeAction[];
}

export interface HomeCopy {
  hero: HeroCopy;
  whatIsEnactus: WhatIsEnactusCopy;
  audiencePaths: AudiencePath[];
  featuredProject: FeaturedProjectCopy;
  howWeWork: HowWeWorkCopy;
  cta: CtaCopy;
}

/**
 * The h1 and the lead are not here: they are the `/` row of
 * src/data/routes.ts, which is also what the <title> and the meta description
 * read. One sentence, one place.
 */
export const home: HomeCopy = {
  hero: {
    kicker: {
      th: 'ทีม Enactus มหาวิทยาลัยเชียงใหม่',
      en: 'Enactus team at Chiang Mai University',
    },
    actions: {
      primary: {
        label: { th: 'ดูโครงการของเรา', en: 'See our projects' },
        path: '/projects',
      },
      secondary: {
        label: { th: 'ร่วมทีมกับเรา', en: 'Join the team' },
        path: '/join',
      },
    },
    imageAlt: { th: '', en: '' },
  },

  whatIsEnactus: {
    title: { th: 'Enactus คืออะไร', en: 'What is Enactus?' },
    body: {
      th: 'Enactus เป็นเครือข่ายนักศึกษาระดับโลก ก่อตั้งในสหรัฐอเมริกาเมื่อปี 2518 (ค.ศ. 1975) ปัจจุบันมีเครือข่ายใน 6 ทวีป นักศึกษาใช้ความรู้ด้านธุรกิจและนวัตกรรม ทำโครงการที่สร้างรายได้และแก้ปัญหาสังคมไปพร้อมกัน ในประเทศไทยดำเนินงานโดยมูลนิธิรากแก้ว ในชื่อ "โครงการรากแก้ว – Enactus"',
      en: 'Enactus is a global student network founded in the United States in 1975, now active on six continents. Students use business and innovation to run projects that earn income and solve social problems at the same time. In Thailand it runs as the "Rakkaew – Enactus" programme of the Rakkaew Foundation.',
    },
    meaning: [
      {
        word: 'Entrepreneurial',
        emphasis: 'En',
        gloss: { th: 'คิดแบบผู้ประกอบการ', en: 'think like a business' },
      },
      {
        word: 'Action',
        emphasis: 'Act',
        gloss: { th: 'ลงมือทำจริง', en: 'take real action' },
      },
      {
        word: 'Us',
        emphasis: 'Us',
        gloss: {
          th: 'นักศึกษา อาจารย์ และภาคธุรกิจร่วมกัน',
          en: 'students, academics and business leaders together',
        },
      },
    ],
    sourceIds: ['S1', 'S3'],
  },

  audiencePaths: [
    {
      icon: 'house',
      title: { th: 'สำหรับชุมชน', en: 'For communities' },
      text: {
        th: 'มีปัญหาในพื้นที่ หรือมีของดีที่อยากพัฒนาให้ขายได้ คุยกับเราได้',
        en: 'Have a local problem, or a local product you want to sell better? Talk to us.',
      },
      action: {
        label: { th: 'ติดต่อทีม', en: 'Contact the team' },
        path: '/contact',
      },
    },
    {
      icon: 'users',
      title: { th: 'สำหรับนักศึกษา มช.', en: 'For CMU students' },
      text: {
        th: 'อยากลงมือทำโครงการจริงกับชุมชน ไม่จำเป็นต้องเรียนบริหาร',
        en: "Want to work on real projects with communities? You don't need to study business.",
      },
      action: {
        label: { th: 'ดูวิธีร่วมทีม', en: 'How to join' },
        path: '/join',
      },
    },
    {
      icon: 'handshake',
      title: { th: 'สำหรับองค์กรและผู้สนับสนุน', en: 'For organisations and supporters' },
      text: {
        th: 'ร่วมสนับสนุนโครงการที่สร้างรายได้ให้ชุมชนอย่างยั่งยืน',
        en: 'Support projects that create lasting income for communities.',
      },
      action: {
        label: { th: 'คุยเรื่องความร่วมมือ', en: 'Talk about partnering' },
        path: '/contact',
      },
    },
  ],

  featuredProject: {
    slug: 'whywaste',
    action: {
      label: { th: 'อ่านเรื่องโครงการ', en: 'Read about the project' },
      /**
       * The projects list, not `/projects/whywaste`: that page is built in
       * task 09 (docs/ROADMAP.md), and a link to a page that does not exist
       * is a 404 for a reader and an error in the site check. Point this at
       * the project's own page in the same commit that creates it.
       */
      path: '/projects',
    },
  },

  howWeWork: {
    title: {
      th: 'เราทำงานกับชุมชนอย่างไร',
      en: 'How we work with communities',
    },
    steps: [
      {
        title: { th: 'ฟังจากชุมชน', en: 'Listen' },
        body: {
          th: 'ลงพื้นที่ คุยกับคนในชุมชน เข้าใจปัญหาและทรัพยากรที่มี',
          en: 'Visit, talk with residents, understand the problem and local resources',
        },
      },
      {
        title: { th: 'ออกแบบร่วมกัน', en: 'Design together' },
        body: {
          th: 'คิดสินค้าหรือบริการกับชุมชน ใช้ของที่มีในพื้นที่',
          en: 'Create a product or service with the community using local materials',
        },
      },
      {
        title: { th: 'ทดลองขายจริง', en: 'Test with real buyers' },
        body: {
          th: 'ทดสอบกับลูกค้าจริง ปรับจนขายได้',
          en: 'Sell to real customers and improve until it works',
        },
      },
      {
        title: { th: 'ส่งต่อให้ชุมชน', en: 'Hand over' },
        body: {
          th: 'ชุมชนดูแลและหารายได้ต่อได้เอง',
          en: 'The community runs it and keeps the income',
        },
      },
    ],
  },

  cta: {
    title: { th: 'อยากทำงานกับเรา?', en: 'Want to work with us?' },
    body: {
      th: 'ชุมชน นักศึกษา และองค์กรที่สนใจ ติดต่อทีมได้โดยตรง',
      en: 'Communities, students and organisations can contact the team directly.',
    },
    actions: [
      {
        label: { th: 'ติดต่อเรา', en: 'Contact us' },
        path: '/contact',
      },
      {
        label: { th: 'ร่วมทีม', en: 'Join the team' },
        path: '/join',
      },
    ],
  },
};
