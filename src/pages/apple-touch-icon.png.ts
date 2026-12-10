/**
 * The home-screen icon on iOS, at the 180px it asks for. It is opaque: iOS
 * composites the icon onto a tile and renders transparency as black.
 */
import type { APIRoute } from 'astro';

import { appIconPng } from '../lib/icons';

export const APPLE_TOUCH_ICON_SIZE = 180;

export const GET: APIRoute = () =>
  new Response(appIconPng(APPLE_TOUCH_ICON_SIZE), {
    headers: { 'Content-Type': 'image/png' },
  });
