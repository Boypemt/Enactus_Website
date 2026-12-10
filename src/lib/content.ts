/**
 * Everything a page asks the content collections, in one place.
 *
 * The rule these helpers exist to enforce: **a component never picks `.th` or
 * `.en` itself.** Everything out of here is already in one language, as plain
 * strings, with every `reference()` resolved into the thing it points at. A
 * page renders what it is given.
 *
 * Each helper is a thin wrapper around a pure `localise…` function that takes
 * entries and returns localised objects. The split is deliberate: Astro's
 * content store only exists inside a build, so the pure half is what the unit
 * tests exercise, against the real files read from disk.
 *
 * An absent field stays absent. `results`, `images`, `grant` and the rest are
 * optional in the schema because the team has not confirmed them, and a
 * component is meant to skip the block — never to render an empty one
 * (CLAUDE.md golden rule 1).
 */
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

import {
  formatDate,
  formatMonthYear,
  formatYear,
  localizePath,
  type Locale,
} from '../i18n/utils';

/** A field written in both languages. */
export interface Bilingual {
  th: string;
  en: string;
}

/** What a `reference()` looks like once zod has parsed it. */
interface Ref {
  id: string;
}

/** Pick one language. The only place in the site that indexes by locale. */
function pick(text: Bilingual, locale: Locale): string {
  return text[locale];
}

/* ---------------------------------------------------------------- sources */

export interface SourceEntry {
  id: string;
  data: {
    title: Bilingual;
    url: string;
    publisher: Bilingual;
    date?: string | undefined;
  };
}

export interface Source {
  id: string;
  /** What the ที่มา link says. */
  title: string;
  url: string;
  publisher: string;
  /** Formatted for this language, and absent when the page is undated. */
  date?: string;
}

export function localiseSource(entry: SourceEntry, locale: Locale): Source {
  const { title, url, publisher, date } = entry.data;
  return {
    id: entry.id,
    title: pick(title, locale),
    url,
    publisher: pick(publisher, locale),
    ...(date === undefined ? {} : { date: formatDate(date, locale) }),
  };
}

/**
 * What a "ที่มา:" link says: who published the page, and when, where the
 * source has a date. CONTENT.md's own example is "ข่าว มช. 26 ก.ย. 2568", and
 * `date` is already formatted for the reader's language and era, so the two
 * fields join with a space and read correctly in both.
 *
 * It is a function rather than a field on `Source` because it is a label for
 * one place — `SourceLink` — and a source that is cited in running text wants
 * its title instead.
 */
export function sourceLabel(source: Source): string {
  return source.date === undefined
    ? source.publisher
    : `${source.publisher} ${source.date}`;
}

/** One entry of a "ที่มา:" line: what the link says, and where it goes. */
export interface Citation {
  href: string;
  label: string;
}

/**
 * The citations for one list of sources, ready for `SourceList`.
 *
 * `sourceLabel` names the publisher, which is what a reader wants nine times
 * out of ten. It stops working when one claim cites the same publisher twice:
 * the About page's worldwide block cites [S1] and [S2], both Enactus, and
 * that rendered as "ที่มา: Enactus, Enactus" — two links with the same name
 * going to different pages, which is a guess for anyone reading the page and
 * a coin toss for anyone hearing the links read out.
 *
 * So where a label is not unique within its own list, that source shows its
 * title instead, which is the thing that tells the two apart. The comparison
 * is per list, not site-wide: two blocks citing Enactus separately are each
 * unambiguous where they stand.
 */
export function sourceCitations(sources: Source[]): Citation[] {
  const seen = new Map<string, number>();
  for (const source of sources) {
    const label = sourceLabel(source);
    seen.set(label, (seen.get(label) ?? 0) + 1);
  }

  return sources.map((source) => {
    const label = sourceLabel(source);
    return {
      href: source.url,
      label: (seen.get(label) ?? 0) > 1 ? source.title : label,
    };
  });
}

/** Sources by id, so a reference can be resolved without re-reading them. */
export function sourceIndex(entries: SourceEntry[], locale: Locale): Map<string, Source> {
  return new Map(entries.map((entry) => [entry.id, localiseSource(entry, locale)]));
}

function resolveSources(refs: Ref[], index: Map<string, Source>, who: string): Source[] {
  return refs.map((ref) => {
    const source = index.get(ref.id);
    if (!source) {
      throw new Error(
        `${who} cites the source "${ref.id}", which is not in sources.json`,
      );
    }
    return source;
  });
}

/* ----------------------------------------------------------------- awards */

export interface AwardEntry {
  id: string;
  data: {
    id: string;
    date: Date;
    order?: number | undefined;
    eventDates?: Bilingual | undefined;
    event: Bilingual;
    place: Bilingual;
    result: Bilingual;
    shortLabel?: Bilingual | undefined;
    grant?: Bilingual | undefined;
    sources: Ref[];
    projectId?: string | undefined;
    outcomeNote?: Bilingual | undefined;
    verifiedOutcome: boolean;
  };
}

export interface Award {
  id: string;
  /** For sorting and for anything that needs the raw value. */
  date: Date;
  /** Tie-breaker among awards from the same day, lower first. */
  order?: number;
  /** 2568 in Thai, 2025 in English. */
  year: string;
  /** The span to show, where the event ran over more than one day. */
  eventDates?: string;
  event: string;
  place: string;
  /** The whole claim, as the achievements page states it. */
  result: string;
  /** The claim in a few words, for a badge. Absent on an award without one. */
  shortLabel?: string;
  grant?: string;
  /** Anything a reader would otherwise assume, e.g. a result not made public. */
  outcomeNote?: string;
  projectId?: string;
  sources: Source[];
}

export function localiseAward(
  entry: AwardEntry,
  sources: Map<string, Source>,
  locale: Locale,
): Award {
  const d = entry.data;
  return {
    id: entry.id,
    date: d.date,
    year: formatYear(d.date, locale),
    ...(d.order === undefined ? {} : { order: d.order }),
    event: pick(d.event, locale),
    place: pick(d.place, locale),
    result: pick(d.result, locale),
    ...(d.eventDates === undefined ? {} : { eventDates: pick(d.eventDates, locale) }),
    ...(d.shortLabel === undefined ? {} : { shortLabel: pick(d.shortLabel, locale) }),
    ...(d.grant === undefined ? {} : { grant: pick(d.grant, locale) }),
    ...(d.outcomeNote === undefined ? {} : { outcomeNote: pick(d.outcomeNote, locale) }),
    ...(d.projectId === undefined ? {} : { projectId: d.projectId }),
    sources: resolveSources(d.sources, sources, `the award "${entry.id}"`),
  };
}

/**
 * Newest first, then by the entry's own `order`.
 *
 * The date decides. `order` only breaks a tie, which is what the two awards
 * from the National Exposition are: one ceremony, one date, and without a
 * tie-breaker their order was whichever file the loader read first. An award
 * with no `order` sorts after the ones that have one, so adding the field to
 * a single entry in a group is enough to lift it.
 */
const LAST = Number.MAX_SAFE_INTEGER;

function byDateThenOrder(a: Award, b: Award): number {
  return b.date.getTime() - a.date.getTime() || (a.order ?? LAST) - (b.order ?? LAST);
}

/** Newest first: the most recent thing the team did is the one to lead with. */
export function localiseAwards(
  entries: AwardEntry[],
  sources: Map<string, Source>,
  locale: Locale,
): Award[] {
  return entries
    .map((entry) => localiseAward(entry, sources, locale))
    .sort(byDateThenOrder);
}

/* --------------------------------------------------------------- projects */

/**
 * What `image()` produces: the same metadata an `import` of the file gives, so
 * a project photo can go straight to `SmartImage` and be served as AVIF and
 * WebP at several widths. The import is type-only, so nothing here needs a
 * real image at test time.
 */
export type ImageSrc = ImageMetadata;

export interface ProjectEntry {
  id: string;
  data: {
    slug: string;
    locale: Locale;
    title: string;
    year: string;
    status: 'active' | 'completed' | 'planned';
    summary: string;
    problem: string;
    approach: string;
    community: {
      name: string;
      subDistrict?: string | undefined;
      district?: string | undefined;
      province: string;
      area?: string | undefined;
    };
    results?: { value: string; label: string; source: Ref }[] | undefined;
    images?: { src: ImageSrc; alt: string }[] | undefined;
    awards?: Ref[] | undefined;
    sources: Ref[];
  };
}

export interface ProjectResult {
  value: string;
  label: string;
  source: Source;
}

export interface Project {
  slug: string;
  locale: Locale;
  title: string;
  year: string;
  status: 'active' | 'completed' | 'planned';
  summary: string;
  problem: string;
  approach: string;
  community: {
    name: string;
    subDistrict?: string;
    district?: string;
    province: string;
    /** The short written place, e.g. "อ.แม่ริม จ.เชียงใหม่", for the facts row. */
    area?: string;
  };
  /** Absent until the team gives real numbers with a source. */
  results?: ProjectResult[];
  /** Absent until the team sends photos with consent. */
  images?: { src: ImageSrc; alt: string }[];
  awards: Award[];
  sources: Source[];
}

export function localiseProject(
  entry: ProjectEntry,
  sources: Map<string, Source>,
  awards: Map<string, Award>,
  locale: Locale,
): Project {
  const d = entry.data;
  const who = `the project "${d.slug}" (${d.locale})`;

  // The file already is one language; `locale` is here to catch a file that
  // says `locale: en` in a `.th.md`, which would otherwise show English on a
  // Thai page with nothing to explain why.
  if (d.locale !== locale) {
    throw new Error(`${who} was asked for as ${locale}, but the file says ${d.locale}`);
  }

  return {
    slug: d.slug,
    locale: d.locale,
    title: d.title,
    year: d.year,
    status: d.status,
    summary: d.summary,
    problem: d.problem,
    approach: d.approach,
    community: {
      name: d.community.name,
      province: d.community.province,
      ...(d.community.district === undefined ? {} : { district: d.community.district }),
      ...(d.community.subDistrict === undefined
        ? {}
        : { subDistrict: d.community.subDistrict }),
      ...(d.community.area === undefined ? {} : { area: d.community.area }),
    },
    ...(d.results === undefined
      ? {}
      : {
          results: d.results.map((result) => ({
            value: result.value,
            label: result.label,
            source: resolveSources([result.source], sources, who)[0] as Source,
          })),
        }),
    ...(d.images === undefined ? {} : { images: d.images }),
    awards: (d.awards ?? []).map((ref) => {
      const award = awards.get(ref.id);
      if (!award) {
        throw new Error(`${who} references the award "${ref.id}", which does not exist`);
      }
      return award;
    }),
    sources: resolveSources(d.sources, sources, who),
  };
}

/* --------------------------------------------------------------- timeline */

export interface TimelineEntry {
  id: string;
  data: {
    date: string;
    title: Bilingual;
    body?: Bilingual | undefined;
    sources: Ref[];
  };
}

export interface TimelineItem {
  id: string;
  /** The stored value, `YYYY-MM` or `YYYY-MM-DD`, which the list sorts by. */
  date: string;
  /** The date as the reader sees it, to the precision the source has. */
  when: string;
  title: string;
  body?: string;
  sources: Source[];
}

/** `2025-03` is a month the source gave; only a full date gets a day. */
function formatPartialDate(date: string, locale: Locale): string {
  return date.length === 'YYYY-MM'.length
    ? formatMonthYear(date, locale)
    : formatDate(date, locale);
}

/** Oldest first: a journey reads forwards. */
export function localiseTimeline(
  entries: TimelineEntry[],
  sources: Map<string, Source>,
  locale: Locale,
): TimelineItem[] {
  return entries
    .map((entry) => ({
      id: entry.id,
      date: entry.data.date,
      when: formatPartialDate(entry.data.date, locale),
      title: pick(entry.data.title, locale),
      ...(entry.data.body === undefined ? {} : { body: pick(entry.data.body, locale) }),
      sources: resolveSources(
        entry.data.sources,
        sources,
        `the timeline entry "${entry.id}"`,
      ),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Where a project's page lives, in the reader's language. One place, so the
 * list, the card and getStaticPaths cannot disagree about the URL.
 */
export function projectPath(slug: string, locale: Locale): string {
  return localizePath(`/projects/${slug}`, locale);
}

/* ------------------------------------------------- what a page actually calls */

async function sources(locale: Locale): Promise<Map<string, Source>> {
  return sourceIndex(await getCollection('sources'), locale);
}

/** The sources with these ids, in the order asked for. */
export async function getSources(ids: string[], locale: Locale): Promise<Source[]> {
  const index = await sources(locale);
  return resolveSources(
    ids.map((id) => ({ id })),
    index,
    'getSources',
  );
}

/** Every award, newest first. */
export async function getAwards(locale: Locale): Promise<Award[]> {
  return localiseAwards(await getCollection('awards'), await sources(locale), locale);
}

/**
 * Newest first, then by title.
 *
 * `year` is the year as this language counts it — 2568 in Thai, 2025 in
 * English — so the numbers differ between the two tables but the order they
 * put a list in is the same. Title breaks a tie so the list cannot reshuffle
 * between builds when two projects share a year.
 */
function byNewest(a: Project, b: Project): number {
  return b.year.localeCompare(a.year) || a.title.localeCompare(b.title);
}

/** Every project written in this language, newest first. */
export async function getProjects(locale: Locale): Promise<Project[]> {
  const index = await sources(locale);
  const awards = new Map(
    localiseAwards(await getCollection('awards'), index, locale).map((award) => [
      award.id,
      award,
    ]),
  );
  const entries = await getCollection('projects');

  return entries
    .filter((entry) => entry.data.locale === locale)
    .map((entry) => localiseProject(entry, index, awards, locale))
    .sort(byNewest);
}

/** One project, or undefined when this language does not have it. */
export async function getProject(
  slug: string,
  locale: Locale,
): Promise<Project | undefined> {
  const all = await getProjects(locale);
  return all.find((project) => project.slug === slug);
}

/**
 * The collection entry behind a project, for a page that needs the file
 * itself and not only its data — the markdown body is on the entry, and
 * rendering it is `render(entry)`.
 */
export async function getProjectEntry(
  slug: string,
  locale: Locale,
): Promise<CollectionEntry<'projects'> | undefined> {
  const entries = await getCollection('projects');
  return entries.find(
    (entry) => entry.data.slug === slug && entry.data.locale === locale,
  );
}

/** The team's milestones, oldest first. */
export async function getTimeline(locale: Locale): Promise<TimelineItem[]> {
  return localiseTimeline(await getCollection('timeline'), await sources(locale), locale);
}
