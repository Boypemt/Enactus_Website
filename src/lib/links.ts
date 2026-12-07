/**
 * The attributes an external link needs, in one place, so Button, TextLink and
 * SourceLink cannot drift apart on something this easy to get wrong.
 *
 * `rel="noopener"` stops the new tab from reaching back through
 * `window.opener`. Modern browsers imply it with `target="_blank"`, but it is
 * written out because older ones do not, and because it documents the intent.
 */
export interface ExternalAttrs {
  target: '_blank';
  rel: 'noopener';
}

export const EXTERNAL_LINK_ATTRS: ExternalAttrs = { target: '_blank', rel: 'noopener' };

/** Spread the result: `{...externalAttrs(external)}`. */
export function externalAttrs(external: boolean): ExternalAttrs | Record<string, never> {
  return external ? { ...EXTERNAL_LINK_ATTRS } : {};
}
