/**
 * Reading side-heading rows back out of rendered markup.
 *
 * Several test files share one fact about them: below `lg` the gap between a
 * heading and its content is `SideHeading`'s own, the same on every page that
 * uses it, and nothing inside the content column adds a second one on top
 * (src/components/ui/SideHeading.astro). Each of those files renders a
 * different band, so the reading is here and the expectation is there.
 */

/** The classes SideHeading puts on the content column of a headed row. */
export const STACKED_GAP = 'mt-6 lg:mt-0';

export interface SideHeadingRow {
  /** What the heading column holds. Empty on a row with no heading. */
  heading: string;
  /** The content column's own classes. */
  content: string;
  /** The tag that opens the content column, as it was written. */
  firstTag: string;
}

/**
 * The heading column, the content column's classes and the element that opens
 * it, for every row in the markup. The two columns are siblings, which is what
 * makes them findable without a DOM.
 */
const ROW =
  /<div class="lg:col-span-1">([\s\S]*?)<\/div><div class="([^"]*lg:col-span-2[^"]*)">\s*(<[^>]*>)?/g;

export function sideHeadingRows(html: string): SideHeadingRow[] {
  const rows = [...html.matchAll(ROW)].map((match) => ({
    heading: match[1] ?? '',
    content: match[2] ?? '',
    firstTag: match[3] ?? '',
  }));

  // Every heading column belongs to a row, so a row that did not parse is a
  // broken reading rather than a passing test.
  const columns = html.match(/<div class="lg:col-span-1">/g)?.length ?? 0;
  if (rows.length !== columns) {
    throw new Error(`read ${rows.length} side-heading rows of ${columns}`);
  }

  return rows;
}

/** A top margin on an element, which a content column's first one must not have. */
export const TOP_MARGIN = /\bmt-\d/;
