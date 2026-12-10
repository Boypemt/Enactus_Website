/**
 * The structured data in the head: what the site tells a search engine about
 * itself in machine-readable form.
 *
 * Two things only, and both are things the page already says in words:
 *
 * - **Organization**, on the home page. Who the team is, where it lives, and
 *   that it is part of Chiang Mai University — which is what stops a search
 *   engine reading "Enactus CMU" as the unrelated American team the comment
 *   in src/data/site.ts warns about.
 * - **BreadcrumbList**, on every page below the home page, so a result for a
 *   project shows the trail that led to it.
 *
 * Nothing here invents a fact (CLAUDE.md golden rule 1). `sameAs` lists the
 * social accounts the team has actually given us, which today is none, and an
 * empty list is left out rather than published as an empty array.
 */

/** A node, ready to be JSON-stringified into a <script type="application/ld+json">. */
export type JsonLd = Record<string, unknown>;

export interface Crumb {
  /** What the reader sees in the trail: the page's own title. */
  name: string;
  /** Absolute, because a crawler may meet the trail away from the page. */
  url: string;
}

export interface OrganizationInput {
  /** `site.name`, so the name is never typed here. */
  name: string;
  /** The site's own absolute home page URL. */
  url: string;
  parent: { name: string; url: string };
  /** Profiles the team has confirmed. Empty today. */
  sameAs: string[];
}

export function organizationSchema({
  name,
  url,
  parent,
  sameAs,
}: OrganizationInput): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    parentOrganization: {
      '@type': 'CollegeOrUniversity',
      name: parent.name,
      url: parent.url,
    },
    // An empty sameAs says "we have checked and there are none", which is not
    // what we know: we have not been given them yet. So it is left out.
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/**
 * Every path from the home page down to this one: `/projects/whywaste` gives
 * `['/', '/projects', '/projects/whywaste']`.
 *
 * The path must already be canonical — no `/en` prefix — which is what
 * `canonicalPath` in src/i18n/utils.ts returns.
 */
export function ancestorPaths(path: string): string[] {
  const segments = path.split('/').filter((segment) => segment !== '');
  const paths = ['/'];

  for (const segment of segments) {
    const parent = paths[paths.length - 1];
    paths.push(parent === '/' ? `/${segment}` : `${parent}/${segment}`);
  }

  return paths;
}

/**
 * The trail, or nothing.
 *
 * A trail of one is the home page describing itself, which tells a search
 * engine nothing it does not already have from the URL, so it is not
 * published.
 */
export function breadcrumbSchema(crumbs: Crumb[]): JsonLd | undefined {
  if (crumbs.length < 2) return undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/**
 * A node as it goes into the page.
 *
 * `<` is escaped because the JSON sits inside a `<script>`: a title holding
 * `</script>` would otherwise end the element and put the rest of the data on
 * the page as markup. No title does today, which is exactly why it is worth
 * handling here rather than remembering later.
 */
export function serialiseJsonLd(schema: JsonLd): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}
