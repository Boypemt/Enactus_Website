/**
 * The about page's own copy, in both languages.
 *
 * Same reasoning as src/data/home.ts: these strings are a structure, not a
 * flat list of labels, so `Bilingual` keeps each pair together and a value
 * cannot exist in one language only.
 *
 * Every sentence below is from docs/CONTENT.md → About. Nothing here is
 * written for the site (CLAUDE.md golden rule 1), with one exception, marked
 * ⚠️ on each block: CONTENT.md names the four blocks in English only, so the
 * Thai headings are plain renderings of those names and need confirming
 * (docs/CONTENT_GAPS.md item 16). They name a block; they make no claim.
 */
import type { Bilingual } from './site';

export interface AboutBlock {
  title: Bilingual;
  body: Bilingual;
  /** Ids in src/content/sources.json, in the order they should be shown. */
  sourceIds: string[];
}

/**
 * One of the four values Enactus names.
 *
 * `term` is the English word the network uses, kept apart from the label so
 * the Thai page can show both — the label to read and the term it translates
 * — while the English page shows the word once rather than twice over.
 */
export interface AboutValue {
  label: Bilingual;
  term: string;
}

export interface WorldwideBlock extends AboutBlock {
  values: AboutValue[];
}

/**
 * The Thailand block. `body` is the paragraph, `activitiesLead` is the clause
 * that introduces the three activities and `activities` are the three
 * themselves.
 *
 * CONTENT.md writes all of it as one sentence. Splitting it at the clause
 * boundary makes the three a real list, as the prompt asks, and changes no
 * word: it is the same sentence with the final clause set as the list it
 * already describes.
 */
export interface ThailandBlock extends AboutBlock {
  activitiesLead: Bilingual;
  activities: Bilingual[];
}

/**
 * The journey block is a heading and nothing else: the events themselves are
 * the timeline collection, shared with the achievements page, so there is no
 * body to store here and no second copy of the dates to drift.
 */
export type JourneyBlock = Pick<AboutBlock, 'title'>;

export interface AboutCopy {
  ourTeam: AboutBlock;
  worldwide: WorldwideBlock;
  thailand: ThailandBlock;
  journey: JourneyBlock;
}

export const about: AboutCopy = {
  ourTeam: {
    /** ⚠️ Thai heading written here; CONTENT.md says "Our team". */
    title: { th: 'ทีมของเรา', en: 'Our team' },
    body: {
      th: 'ทีมได้รับการสนับสนุนจากกองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ สมาชิกมาจากหลายคณะ เช่น คณะบริหารธุรกิจ และมีอาจารย์ที่ปรึกษาจากคณะวิทยาศาสตร์ กองพัฒนานักศึกษา และคณะสถาปัตยกรรมศาสตร์',
      en: 'The team is supported by the CMU Student Development Division. Members come from several faculties, including Business Administration, with advisors from the Faculty of Science, the Student Development Division and the Faculty of Architecture.',
    },
    sourceIds: ['S5'],
  },

  worldwide: {
    /** ⚠️ Thai heading written here; CONTENT.md says "Enactus worldwide". */
    title: { th: 'Enactus ทั่วโลก', en: 'Enactus worldwide' },
    body: {
      th: 'ก่อตั้งปี 2518 (ค.ศ. 1975) เป็นองค์กรไม่แสวงหากำไรในสหรัฐอเมริกา ขยายสู่ต่างประเทศในปี 2538 (ค.ศ. 1995) มีสำนักงานประเทศ 33 แห่ง และนักศึกษา Enactus ทั่วโลกสร้างโครงการและธุรกิจมาแล้วกว่า 75,000 โครงการ',
      en: 'Founded in 1975 as a US non-profit, Enactus expanded internationally in 1995. It has 33 independent country offices, and Enactus students worldwide have launched more than 75,000 projects and businesses.',
    },
    values: [
      { label: { th: 'ความซื่อตรง', en: 'Integrity' }, term: 'Integrity' },
      { label: { th: 'ความมุ่งมั่น', en: 'Passion' }, term: 'Passion' },
      { label: { th: 'นวัตกรรม', en: 'Innovation' }, term: 'Innovation' },
      { label: { th: 'การร่วมมือ', en: 'Collaboration' }, term: 'Collaboration' },
    ],
    sourceIds: ['S1', 'S2'],
  },

  thailand: {
    /** ⚠️ Thai heading written here; CONTENT.md says "Enactus in Thailand". */
    title: { th: 'Enactus ในประเทศไทย', en: 'Enactus in Thailand' },
    body: {
      th: 'ในประเทศไทย มูลนิธิรากแก้วดำเนินงาน "โครงการรากแก้ว – Enactus" ให้มหาวิทยาลัยทั่วประเทศนำความรู้ของนักศึกษาและอาจารย์ไปพัฒนาชุมชน ทั้งด้านเศรษฐกิจ สังคม และสิ่งแวดล้อม ตามเป้าหมายการพัฒนาที่ยั่งยืน (SDGs)',
      en: 'In Thailand, the Rakkaew Foundation runs the "Rakkaew – Enactus" programme, helping universities apply student and faculty knowledge to community development (economic, social and environmental) in line with the SDGs.',
    },
    activitiesLead: {
      th: 'กิจกรรมหลักมี 3 อย่าง คือ',
      en: 'Its three main activities are:',
    },
    activities: [
      { th: 'เวิร์กช็อปพัฒนาทีม (EmpowerU)', en: 'team workshops (EmpowerU)' },
      { th: 'การประกวดระดับประเทศ (National Exposition)', en: 'the National Exposition' },
      { th: 'การแข่งขันระดับโลก (World Cup)', en: 'the global World Cup' },
    ],
    sourceIds: ['S3'],
  },

  journey: {
    /** ⚠️ Thai heading written here; CONTENT.md says "Our journey". */
    title: { th: 'เส้นทางของเรา', en: 'Our journey' },
  },
};
