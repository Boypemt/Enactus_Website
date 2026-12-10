/** The home-screen icons the web manifest lists. */
import type { APIRoute, GetStaticPaths } from 'astro';

import { appIconPng } from '../lib/icons';
import { APP_ICON_SIZES } from '../lib/manifest';

export const getStaticPaths = (() =>
  APP_ICON_SIZES.map((size) => ({
    params: { size: String(size) },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) =>
  new Response(appIconPng(Number(params.size)), {
    headers: { 'Content-Type': 'image/png' },
  });
