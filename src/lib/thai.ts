/**
 * Thai is written without spaces between words, so a browser has to guess
 * where a line may break. On a compound word the guess is often wrong, and a
 * heading splits into two words that mean something else:
 *
 *   ใช้ธุรกิจแก้ปัญหาชุมชนและสิ่ง
 *   แวดล้อม                        ← "สิ่งแวดล้อม" (environment) torn in half
 *
 * U+2060 WORD JOINER is a zero-width character that means "no break here".
 * It has no visual effect and adds no space.
 *
 * See docs/DESIGN_SYSTEM.md → Typography → Thai line breaks. The rule is to
 * use this in headings, buttons and short labels only, and to keep it in the
 * data (src/i18n, src/content, src/data), never in a component.
 */

/** U+2060 WORD JOINER. */
export const WORD_JOINER = '\u2060';

/**
 * Join the parts of a compound word so a browser cannot break between them.
 *
 *   keepTogether('สิ่ง', 'แวดล้อม')  // 'สิ่ง⁠แวดล้อม'
 *
 * Empty parts are dropped, so a conditional part does not leave a stray
 * joiner behind. Parts are joined exactly as given: no trimming, because a
 * deliberate space inside a part is the caller's business.
 */
export function keepTogether(...parts: string[]): string {
  return parts.filter((part) => part !== '').join(WORD_JOINER);
}

/** Is there a word joiner anywhere in this string? */
export function hasWordJoiner(text: string): boolean {
  return text.includes(WORD_JOINER);
}

/**
 * The string as a reader sees it, with the joiners taken out.
 *
 * Use this for anything that is not rendered as visible text: a `<title>`, a
 * meta description, an aria-label, a slug or a search index. A word joiner is
 * invisible on screen but it is still a character, and it would show up in a
 * URL or break a string comparison.
 */
export function stripWordJoiners(text: string): string {
  return text.replaceAll(WORD_JOINER, '');
}
