/**
 * Two tiny helpers that every component in src/components/ui/ uses. They exist
 * so that a component can build its class list in one place and still accept a
 * `class` prop from the caller, without pulling in clsx or cva.
 *
 * There is deliberately no class-merging logic here (no "tailwind-merge"). A
 * component that needs to look different gets a variant, not an override —
 * CLAUDE.md golden rule 3.
 */

/** Anything that may appear in a class list. Falsy entries are dropped. */
export type ClassValue = string | false | null | undefined;

/**
 * Join class names, dropping anything falsy, and return `undefined` when
 * nothing is left. Returning `undefined` rather than `''` matters: Astro omits
 * an attribute whose value is `undefined`, so an unstyled element does not get
 * a stray `class=""`.
 */
export function cx(...values: ClassValue[]): string | undefined {
  const parts: string[] = [];

  for (const value of values) {
    if (!value) continue;
    for (const name of value.split(/\s+/)) {
      if (name) parts.push(name);
    }
  }

  return parts.length > 0 ? parts.join(' ') : undefined;
}

/**
 * A lookup built by {@link variants}. Calling it with a key that is not in the
 * map is a type error, so a typo in a component, or a variant that was removed
 * from the map, fails `astro check` instead of silently rendering unstyled.
 */
export interface VariantLookup<M extends Record<string, string>> {
  (key: keyof M): string;
  /** Every variant name, in the order they were declared. */
  readonly keys: readonly (keyof M)[];
  /** The underlying map, for a styleguide that wants name and classes. */
  readonly map: Readonly<M>;
}

/**
 * Turn a map of variant name to classes into a typed lookup.
 *
 * ```ts
 * const tone = variants({ paper: 'bg-paper text-ink', mist: 'bg-mist text-ink' });
 * tone('paper'); // 'bg-paper text-ink'
 * tone('cream'); // type error
 * ```
 *
 * `keys` lets the styleguide iterate every variant instead of repeating the
 * list, so a new variant shows up there without anyone remembering to add it.
 */
export function variants<M extends Record<string, string>>(map: M): VariantLookup<M> {
  const lookup = (key: keyof M): string => map[key];

  return Object.assign(lookup, {
    keys: Object.keys(map) as (keyof M)[],
    map: map as Readonly<M>,
  });
}
