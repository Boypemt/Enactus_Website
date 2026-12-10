/**
 * /robots.txt, built rather than kept in public/, so the sitemap URL inside it
 * is the `site` from astro.config.mjs. A robots.txt in public/ would have the
 * domain typed into it a second time, and would still be pointing at the
 * Vercel preview on the day the team buys a real domain.
 */
import type { APIRoute } from 'astro';

import { robotsTxt } from '../lib/sitemap';

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    throw new Error(
      'astro.config.mjs has no `site`, so robots.txt cannot name the sitemap',
    );
  }

  return new Response(robotsTxt(site), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
