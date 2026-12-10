/**
 * Every share card, built as a real file: `/og/about.png`, `/og/en/about.png`.
 *
 * It is an endpoint rather than a set of images in public/ so that the cards
 * are generated from the same route table and the same content collection the
 * pages are, in both languages. Adding a page or a project adds its cards; no
 * list here to keep in step.
 *
 * Only pages a search engine may keep get a card. The 404 page and the
 * styleguide are noindex, and src/layouts/BaseLayout.astro asks for no image
 * on those, so nothing points at a card they do not have.
 */
import type { APIRoute, GetStaticPaths } from 'astro';

import { SITE_ROUTES } from '../../data/routes';
import { locales, t } from '../../i18n/utils';
import { getProjects } from '../../lib/content';
import { ogRouteParam } from '../../lib/og';
import { renderOgImage, type OgCard } from '../../lib/og-image';

/**
 * Astro requires a route's props to be indexable by string, so the card's own
 * type is widened rather than written out a second time.
 */
type CardProps = OgCard & Record<string, unknown>;

export const getStaticPaths = (async () => {
  const paths: { params: { path: string }; props: CardProps }[] = [];

  for (const locale of locales) {
    /**
     * The card shows the page's heading, not the short label the nav and the
     * <title> use: a card is read on its own, with no site around it to say
     * what "ร่วมทีม" is about. The wordmark along the bottom says who it is
     * from and which university they are at.
     */
    const wordmark = t(locale, 'og.wordmark');

    for (const route of SITE_ROUTES) {
      paths.push({
        params: { path: ogRouteParam(route.path, locale) },
        props: { title: route.h1[locale], wordmark, locale },
      });
    }

    for (const project of await getProjects(locale)) {
      paths.push({
        params: { path: ogRouteParam(`/projects/${project.slug}`, locale) },
        props: { title: project.title, wordmark, locale },
      });
    }
  }

  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute<CardProps> = async ({ props }) => {
  return new Response(await renderOgImage(props), {
    headers: { 'Content-Type': 'image/png' },
  });
};
