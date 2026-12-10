/**
 * How the site writes a link: the attributes an external one needs, and the
 * `mailto:` and `tel:` URLs built from a plain address or phone number.
 *
 * They are here together so Button, TextLink, SourceLink and the contact rows
 * cannot drift apart on something this easy to get wrong.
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

/**
 * A `mailto:` URL for a plain address. The address is stored without the
 * scheme (src/data/site.ts), because that is the form a reader sees.
 */
export function mailtoHref(email: string): string {
  return `mailto:${email.trim()}`;
}

/**
 * A `tel:` URL for a phone number as docs/CONTENT.md writes it.
 *
 * Everything but the digits and a leading `+` is dropped, so the number
 * dials from a phone: RFC 3966 allows the dashes as visual separators, but
 * some Android dialers still mis-parse them, and nothing is lost by taking
 * them out — the number stays on the page in its readable form.
 *
 * A Thai local number keeps its leading 0 and is **not** turned into +66…:
 * that conversion would be this site rewriting a number the organisation
 * publishes, and it is wrong for any number that is not Thai.
 */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/**
 * A URL as a reader reads it: `https://www.facebook.com/x/` becomes
 * `facebook.com/x`.
 *
 * It is the label beside a channel's name, not the link itself — the `href`
 * always carries the URL in full — so the scheme, the `www.` and a trailing
 * slash come off, and a query string with them: none of the four tells anyone
 * where the link goes, and a tracking query would be the longest part of the
 * line on a 360px screen.
 *
 * Anything that is not a URL comes back unchanged, which is the honest answer
 * for a value the team has typed by hand.
 */
export function readableUrl(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }

  const host = url.host.replace(/^www\./, '');
  const path = url.pathname.replace(/\/+$/, '');
  return `${host}${path}`;
}
