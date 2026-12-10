/**
 * The site's pages: one row per page, in the order they appear in the header.
 *
 * `path` is always the Thai-canonical path, because Thai is served unprefixed;
 * `localizePath(path, locale)` turns it into the English one. Nothing in the
 * site writes `/en/...` by hand.
 *
 * The titles, headings and leads come from docs/CONTENT.md and are stored here
 * rather than in the page files, so no component or page holds a Thai or
 * English sentence (CLAUDE.md golden rule 2). `/projects/whywaste` is not
 * here: it is generated from a content collection in task 09.
 */
import type { Locale, StringKey } from '../i18n/utils';
import type { Bilingual } from './site';

export interface SiteRoute {
  /** The Thai-canonical path, e.g. `/about`. The home page is `/`. */
  path: string;
  /** The label in the header and footer nav. */
  navKey: StringKey;
  /** What goes in <title> before the site name. */
  titleKey: StringKey;
  /**
   * The meta description: one plain sentence or two, 120-155 characters, for
   * a search result and a link preview. It is written for that job rather
   * than reused from `lead`, which is written to be read under the h1 and is
   * often too short to fill a result.
   */
  descriptionKey: StringKey;
  /** The page's h1, from docs/CONTENT.md. */
  h1: Bilingual;
  /**
   * The page's lead sentence, from docs/CONTENT.md. BaseLayout uses it as the
   * meta description, and the real pages will show it under the h1.
   */
  lead: Bilingual;
  /**
   * The header shows this page as its call-to-action button rather than as a
   * nav link. The footer still lists it as a link.
   */
  isCta?: boolean;
}

export const SITE_ROUTES: SiteRoute[] = [
  {
    path: '/',
    navKey: 'nav.home',
    titleKey: 'site.name',
    descriptionKey: 'meta.home',
    h1: {
      th: 'ใช้ธุรกิจสร้างรายได้ให้ชุมชน ควบคู่กับการดูแลสิ่งแวดล้อม',
      en: 'Building community income, caring for the environment',
    },
    lead: {
      th: 'เราเป็นนักศึกษาจากหลายคณะ ทำงานร่วมกับชุมชนในภาคเหนือ เปลี่ยนปัญหาในพื้นที่ให้เป็นสินค้าและรายได้ที่ชุมชนดูแลต่อเองได้',
      en: 'We work with communities in Northern Thailand to turn local problems into products and income they run themselves.',
    },
  },
  {
    path: '/about',
    navKey: 'nav.about',
    titleKey: 'nav.about',
    descriptionKey: 'meta.about',
    h1: { th: 'เกี่ยวกับ Enactus CMU', en: 'About Enactus CMU' },
    lead: {
      th: 'ทีมนักศึกษาหลายคณะของมหาวิทยาลัยเชียงใหม่ ที่ทำโครงการร่วมกับชุมชนภายใต้เครือข่าย Enactus',
      en: 'A multidisciplinary Chiang Mai University student team running community projects as part of the Enactus network',
    },
  },
  {
    path: '/projects',
    navKey: 'nav.projects',
    titleKey: 'nav.projects',
    descriptionKey: 'meta.projects',
    h1: { th: 'โครงการของเรา', en: 'Our projects' },
    lead: {
      th: 'โครงการที่ทีมทำร่วมกับชุมชน',
      en: 'Projects the team runs with communities',
    },
  },
  {
    path: '/achievements',
    navKey: 'nav.achievements',
    titleKey: 'nav.achievements',
    descriptionKey: 'meta.achievements',
    h1: { th: 'ผลงานและรางวัล', en: 'Achievements' },
    lead: {
      th: 'รางวัลและเวทีที่ทีมได้รับเลือก ทุกรายการมีลิงก์ข่าวต้นทาง',
      en: 'Awards and stages the team has reached. Each one links to its original source.',
    },
  },
  {
    path: '/join',
    navKey: 'nav.join',
    titleKey: 'nav.join',
    descriptionKey: 'meta.join',
    h1: { th: 'ร่วมทีม Enactus CMU', en: 'Join Enactus CMU' },
    lead: {
      th: 'ทีมเปิดรับนักศึกษา มช. ที่อยากลงมือทำโครงการจริงกับชุมชน',
      en: 'For CMU students who want to work on real projects with communities',
    },
  },
  {
    path: '/contact',
    navKey: 'nav.contact',
    titleKey: 'nav.contact',
    descriptionKey: 'meta.contact',
    h1: { th: 'ติดต่อเรา', en: 'Contact us' },
    lead: {
      th: 'ชุมชน นักศึกษา และองค์กรที่สนใจ ติดต่อทีมได้ทางช่องทางด้านล่าง',
      en: 'Communities, students and organisations can reach the team through the channels below.',
    },
    isCta: true,
  },
];

/** The links in the header's nav bar: every page except the call to action. */
export const HEADER_NAV_ROUTES = SITE_ROUTES.filter((route) => !route.isCta);

/** The page the header's button and the "contact the team" links point at. */
export function ctaRoute(): SiteRoute {
  const cta = SITE_ROUTES.find((route) => route.isCta);
  if (!cta) throw new Error('SITE_ROUTES has no call-to-action page');
  return cta;
}

/** The row for one path, or undefined for a page that is not in the table. */
export function routeFor(path: string): SiteRoute | undefined {
  return SITE_ROUTES.find((route) => route.path === path);
}

/** Look a bilingual field up, so a component never indexes by locale itself. */
export function inLocale(text: Bilingual, locale: Locale): string {
  return text[locale];
}
