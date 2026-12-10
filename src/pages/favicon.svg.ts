/**
 * The tab icon, drawn from the same leaf as the hero rather than kept as a
 * second copy of the mark in public/.
 */
import type { APIRoute } from 'astro';

import { faviconSvg } from '../lib/icons';

export const GET: APIRoute = () =>
  new Response(faviconSvg(), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
