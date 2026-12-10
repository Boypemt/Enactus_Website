/** For a browser that asks for /favicon.ico before it has read any markup. */
import type { APIRoute } from 'astro';

import { faviconIco } from '../lib/icons';

export const GET: APIRoute = () =>
  new Response(faviconIco(), { headers: { 'Content-Type': 'image/x-icon' } });
