/**
 * Built rather than kept in public/ so that the theme colour is the yellow
 * token and the name is the one string in src/i18n/th.json, not a third copy
 * of either.
 */
import type { APIRoute } from 'astro';

import { webManifest } from '../lib/manifest';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(webManifest(), null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
